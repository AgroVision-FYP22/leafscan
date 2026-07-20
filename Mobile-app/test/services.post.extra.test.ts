import axios from 'axios';
import * as postService from '../services/forum/post';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

jest.mock('axios');
jest.mock('expo-file-system', () => ({
  readAsStringAsync: jest.fn().mockResolvedValue('AAA='),
  getInfoAsync: jest.fn().mockResolvedValue({ exists: true }),
  EncodingType: { Base64: 'base64' },
}));
jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue('user123'),
}));

jest.spyOn(Alert, 'alert').mockImplementation(() => {});

const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockedFS = FileSystem as jest.Mocked<typeof FileSystem>;

describe('forum post service extra', () => {
  beforeEach(() => {
    mockedAxios.post.mockReset();
    mockedAxios.put.mockReset();
    mockedAxios.delete.mockReset();
    mockedAxios.get.mockReset();
    (Alert.alert as jest.Mock).mockClear();
  });

  it('createPost posts data and returns response', async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { ok: true } } as any);
    const res = await postService.createPost({ title: 't', content: 'c', tags: [] } as any);
    expect(res).toEqual({ ok: true });
    expect(mockedAxios.post).toHaveBeenCalledWith(expect.stringMatching(/\/forum\/post$/), expect.objectContaining({ title: 't' }), expect.any(Object));
  });

  it('updatePost sends user_id param from AsyncStorage', async () => {
    mockedAxios.put.mockResolvedValueOnce({ data: { updated: true } } as any);
  const res = await postService.updatePost('pid', { title: 'X' } as any);
    expect(res).toEqual({ updated: true });
  const call = mockedAxios.put.mock.calls[0];
  expect(call).toBeDefined();
  const config = call && call[2] as any;
  expect(config?.params?.user_id).toBe('user123');
  });

  it('deletePost sends user_id param and returns response', async () => {
    mockedAxios.delete.mockResolvedValueOnce({ data: { deleted: true } } as any);
    const res = await postService.deletePost('pid');
    expect(res).toEqual({ deleted: true });
  const delCall = mockedAxios.delete.mock.calls[0];
  expect(delCall).toBeDefined();
  const delConfig = delCall && delCall[1] as any;
  expect(delConfig?.params?.user_id).toBe('user123');
  });

  it('uploadPostImages reads files and posts base64 payload', async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { data: ['url1','url2'] } } as any);
    const images = [
      { uri: 'file:///a/b/c.jpg', fileName: 'c.jpg' },
      { uri: 'file:///d/e/f.png', fileName: 'f.png' },
    ] as unknown as ImagePicker.ImagePickerAsset[];
    const res = await postService.uploadPostImages(images);
    expect(res).toEqual(['url1','url2']);
    expect(mockedFS.readAsStringAsync).toHaveBeenCalled();
    expect(mockedAxios.post).toHaveBeenCalledWith(expect.stringMatching(/\/forum\/upload\/json$/), expect.objectContaining({ images: expect.any(Array) }), expect.any(Object));
  });

  it('getAuthorDetails returns fallback on error', async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error('bad'));
  const res = await postService.getAuthorDetails('author');
  expect(res).toBeDefined();
  expect(res && (res as any).username).toBeDefined();
  expect(res && (res as any).avatar_url).toBeDefined();
  });
});
