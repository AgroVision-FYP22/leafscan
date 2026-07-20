import axios from "axios";
import * as postService from "../services/forum/post";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("forum post service", () => {
  beforeEach(() => mockedAxios.get.mockReset());

  it("getLatestPosts returns data", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { items: [1, 2, 3] },
    } as any);
    const res = await postService.getLatestPosts(0, 10);
    expect(res).toEqual({ items: [1, 2, 3] });
    expect(mockedAxios.get).toHaveBeenCalledWith(
      expect.stringMatching(/\/forum\/post\/latest$/),
      expect.any(Object)
    );
  });

  it("getLatestPostCount returns data", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: 42 } as any);
    const res = await postService.getLatestPostCount();
    expect(res).toBe(42);
  });
});
