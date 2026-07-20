import { getTimeAgo } from "../utils/time";

describe("getTimeAgo", () => {
  const now = new Date("2025-10-12T12:00:00Z");

  beforeAll(() => {
    jest.useFakeTimers({ now });
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it("returns just now for < 60s", () => {
    expect(getTimeAgo("2025-10-12T11:59:45Z")).toBe("just now");
  });

  it("returns minutes for < 1h", () => {
    expect(getTimeAgo("2025-10-12T11:30:00Z")).toBe("30m ago");
  });

  it("returns hours for < 24h", () => {
    expect(getTimeAgo("2025-10-12T09:00:00Z")).toBe("3h ago");
  });

  it("returns days for < 7d", () => {
    expect(getTimeAgo("2025-10-10T12:00:00Z")).toBe("2d ago");
  });

  it("returns weeks for >= 7d", () => {
    expect(getTimeAgo("2025-09-20T12:00:00Z")).toBe("3w ago");
  });
});
