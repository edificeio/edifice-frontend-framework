import { IOdeServices } from '../services/OdeServices';
import { WorkspaceService } from './Service';

describe('WorkspaceService', () => {
  let httpMock: {
    get: ReturnType<typeof vi.fn>;
    putJson: ReturnType<typeof vi.fn>;
  };
  let service: WorkspaceService;

  beforeEach(() => {
    httpMock = { get: vi.fn(), putJson: vi.fn() };
    const mockContext = {
      http: () => httpMock,
    } as unknown as IOdeServices;
    service = new WorkspaceService(mockContext);
  });

  describe('getDocumentProperties', () => {
    it('reads the properties of a document', async () => {
      httpMock.get.mockResolvedValue({ _id: 'doc1', name: 'Record.mp4' });

      await expect(service.getDocumentProperties('doc1')).resolves.toEqual({
        _id: 'doc1',
        name: 'Record.mp4',
      });
      expect(httpMock.get).toHaveBeenCalledWith(
        '/workspace/document/properties/doc1',
      );
    });
  });

  describe('renameDocument', () => {
    it('sends the new name', async () => {
      httpMock.putJson.mockResolvedValue({});

      await service.renameDocument('doc1', 'Record 17-12-2026.mp4');

      expect(httpMock.putJson).toHaveBeenCalledWith('/workspace/rename/doc1', {
        name: 'Record 17-12-2026.mp4',
      });
    });

    it('propagates a failed request', async () => {
      httpMock.putJson.mockRejectedValue(new Error('folders.errors.duplicate'));

      await expect(
        service.renameDocument('doc1', 'Record.mp4'),
      ).rejects.toThrow('folders.errors.duplicate');
    });
  });
});
