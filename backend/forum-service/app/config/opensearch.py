from opensearchpy import OpenSearch
import os
from dotenv import load_dotenv

load_dotenv()

opensearch_host = os.getenv("OPENSEARCH_HOST", "localhost")
opensearch_port = int(os.getenv("OPENSEARCH_PORT", 9200))

os_client = OpenSearch(
    hosts=[{"host": opensearch_host, "port": opensearch_port}],
    http_auth=("admin", "admin"),   
    use_ssl=False,
)

index_name = "posts"

def create_index():
    """Create OpenSearch index with field mappings if it doesn't exist."""
    try:
        if not os_client.indices.exists(index=index_name):
            mapping = {
                "mappings": {
                    "properties": {
                        "title": {"type": "text"},
                        "body": {"type": "text"},
                        "tags": {"type": "text"},
                        "plant_name": {"type": "text"},
                    }
                }
            }
            os_client.indices.create(index=index_name, body=mapping)
        else:
                pass
    except Exception as e:
             
            raise