import pytest
from datetime import datetime, timedelta
from models import HistoryCreate, HistoryResponse
import routes.history as routes_history
import database

 
class InsertOneResult:
    def __init__(self, inserted_id):
        self.inserted_id = inserted_id

class FakeCursor:
    def __init__(self, records):
        self._records = records

    def sort(self, *args, **kwargs):
        return self

    def __aiter__(self):
        async def gen():
            for r in self._records:
                yield r
        return gen()

class FakeCollection:
    def __init__(self):
        self._data = []
        self._next = 1

    async def insert_one(self, doc):
        _id = f"fakeid{self._next}"
        self._next += 1
        stored = doc.copy()
        stored["_id"] = _id
        self._data.append(stored)
        return InsertOneResult(_id)

    def find(self, query):
        user_id = query.get("user_id")
        matching = [d.copy() for d in self._data if d.get("user_id") == user_id]
        
        matching.sort(key=lambda x: x.get("created_at"), reverse=True)
        return FakeCursor(matching)

 
@pytest.fixture
def fake_db(monkeypatch):
    fake = FakeCollection()
    monkeypatch.setattr(database, "history_collection", fake)
    monkeypatch.setattr(routes_history, "history_collection", fake)
    return fake

@pytest.fixture
def sample_payload():
    return {
        "user_id": "unit_test_user",
        "image_url": "http://example.com/leaf.jpg",
        "prediction": "diseased",
        "confidence": 0.9,
        "disease": "Powdery Mildew",
        "description": "Unit test",
        "plant": "Rose",
        "treatment": "Remove infected leaves"
    }

 

@pytest.mark.asyncio
async def test_add_history_success(fake_db, sample_payload):
    """Test that add_history successfully inserts a record"""
    item = HistoryCreate(**sample_payload)
    result = await routes_history.add_history(item)
    assert isinstance(result, HistoryResponse)
    assert result.user_id == sample_payload["user_id"]
    assert result.image_url == sample_payload["image_url"]
    assert result.id.startswith("fakeid")

@pytest.mark.asyncio
async def test_get_user_history_returns_records(fake_db, sample_payload):
    """Test that get_user_history returns inserted records"""
    item = HistoryCreate(**sample_payload)
    inserted = await routes_history.add_history(item)
    records = await routes_history.get_user_history(sample_payload["user_id"])
    assert len(records) == 1
    assert records[0].id == inserted.id

@pytest.mark.asyncio
async def test_get_user_history_empty_list(fake_db):
    """Test that get_user_history returns empty list for non-existent user"""
    records = await routes_history.get_user_history("no_user")
    assert records == []

@pytest.mark.asyncio
async def test_add_history_missing_optional_fields(fake_db):
    """Test inserting a record without optional fields"""
    payload = {
        "user_id": "opt_user",
        "image_url": "url_opt",
        "prediction": "healthy",
        "confidence": 0.8
    }
    item = HistoryCreate(**payload)
    result = await routes_history.add_history(item)
    assert result.disease is None
    assert result.plant is None
    assert result.description is None
    assert result.treatment is None

@pytest.mark.asyncio
async def test_multiple_records_sorting(fake_db):
    """Test that get_user_history returns records sorted by created_at descending"""
    record1 = HistoryCreate(user_id="sort_user", image_url="img1", prediction="p1", confidence=0.7,
                            created_at=datetime(2025,1,1))
    record2 = HistoryCreate(user_id="sort_user", image_url="img2", prediction="p2", confidence=0.9,
                            created_at=datetime(2025,1,2))
    await routes_history.add_history(record1)
    await routes_history.add_history(record2)
    records = await routes_history.get_user_history("sort_user")
    assert records[0].image_url == "img2"
    assert records[1].image_url == "img1"

@pytest.mark.asyncio
async def test_multiple_users_separate_histories(fake_db):
    """Test that different users have separate histories"""
    user1 = HistoryCreate(user_id="user1", image_url="img1", prediction="p1", confidence=0.5)
    user2 = HistoryCreate(user_id="user2", image_url="img2", prediction="p2", confidence=0.9)
    await routes_history.add_history(user1)
    await routes_history.add_history(user2)
    rec1 = await routes_history.get_user_history("user1")
    rec2 = await routes_history.get_user_history("user2")
    assert rec1[0].user_id == "user1"
    assert rec2[0].user_id == "user2"

@pytest.mark.asyncio
async def test_large_number_of_records_sorting(fake_db):
    """Test sorting when many records exist"""
    base_time = datetime.utcnow()
    for i in range(50):
        item = HistoryCreate(user_id="bulk_user", image_url=f"url_{i}", prediction=f"p{i}", confidence=0.5+i*0.01,
                             created_at=base_time + timedelta(minutes=i))
        await routes_history.add_history(item)
    records = await routes_history.get_user_history("bulk_user")
    assert len(records) == 50
    assert records[0].image_url == "url_49"
    assert records[-1].image_url == "url_0"

@pytest.mark.asyncio
async def test_invalid_confidence_raises_error():
    """Test that invalid confidence values raise Pydantic error"""
    payload = {
        "user_id": "bad_conf",
        "image_url": "url",
        "prediction": "p",
        "confidence": 1.5  
    }
    import pytest
    with pytest.raises(ValueError):
        HistoryCreate(**payload)
