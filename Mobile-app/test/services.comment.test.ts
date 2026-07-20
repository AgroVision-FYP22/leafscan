import axios from "axios";
import * as commentService from "../services/forum/comment";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("forum comment service", () => {
  beforeEach(() => mockedAxios.get.mockReset());

  it("getCommentsByPostId returns data", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: [{ id: "c1" }] } as any);
    const res = await commentService.getCommentsByPostId("p1");
    expect(res).toEqual([{ id: "c1" }]);
    expect(mockedAxios.get).toHaveBeenCalledWith(
      expect.stringMatching(/\/forum\/comment\/p1$/),
      expect.any(Object)
    );
  });
});
