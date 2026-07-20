import axios from 'axios';
import * as commentService from '../services/forum/comment';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('forum comment service extra', () => {
  beforeEach(() => {
    mockedAxios.post.mockReset();
    mockedAxios.put.mockReset();
    mockedAxios.delete.mockReset();
    mockedAxios.get.mockReset();
  });

  it('addComment posts data and returns response', async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { ok: true } } as any);
    const res = await commentService.addComment({ content: 'Hi', post_id: 'p1' } as any);
    expect(res).toEqual({ ok: true });
    expect(mockedAxios.post).toHaveBeenCalledWith(expect.stringMatching(/\/forum\/comment$/), expect.objectContaining({ content: 'Hi' }), expect.any(Object));
  });

  it('updateComment sends user_id param via config and returns response', async () => {
    mockedAxios.put.mockResolvedValueOnce({ data: { updated: true } } as any);
    const res = await commentService.updateComment('cid', 'new content');
    expect(res).toEqual({ updated: true });
    const call = mockedAxios.put.mock.calls[0];
    expect(call).toBeDefined();
    const config = call && call[2] as any;
    expect(config?.params?.user_id).toBeDefined();
  });

  it('deleteComment sends user_id param via config and returns response', async () => {
    mockedAxios.delete.mockResolvedValueOnce({ data: { deleted: true } } as any);
    const res = await commentService.deleteComment('cid');
    expect(res).toEqual({ deleted: true });
    const delCall = mockedAxios.delete.mock.calls[0];
    expect(delCall).toBeDefined();
    const delConfig = delCall && delCall[1] as any;
    expect(delConfig?.params?.user_id).toBeDefined();
  });
});
