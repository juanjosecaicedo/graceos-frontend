import {NewFolder, folders} from "@/modules/storage-manager/db-schema/folders";
import {BaseRepository} from "@/repositories/baseRepository";
import {FilterRecordType, SortOptions} from "@/lib/searchCriteriaBuilder";
interface FolderTree {
  id: number;
  name: string;
  parentId: number | null;
  color: string | null;
  level: number;
  children: FolderTree[];
}

class FolderRepositoryClass extends BaseRepository<typeof folders, NewFolder, any> {
  constructor() {
    super(folders, folders.id);
  }

  /**
   * Find storageManager by name
   */
  async findByName(name: string) {
    return super.findBy(folders.name, name, 1);
  }

  /**
   * Get all folders with specific filter configuration and dynamic sorting
   */
  async getAll(
    page = 1,
    perPage = 10,
    filters: { search?: string, type?: string } = {},
    filterConfig: Record<string, { field: any; type: FilterRecordType }> = {},
    sortOptions?: SortOptions,
    sortConfig?: Record<string, any>,
    defaultSort?: { field: any; direction: 'asc' | 'desc' }
  ) {
    return super.getAll(page, perPage, filters, filterConfig, sortOptions, sortConfig, defaultSort);
  }

  /**
   * Get folder tree recursively
   */
  async getFolderTree(): Promise<FolderTree[]> {
    // Obtener todas las carpetas del usuario
    const allFolders = await this.db
      .select()
      .from(folders)

    // Construir el árbol recursivamente
    const buildTree = (parentId: number | null = null, level: number = 0): FolderTree[] => {
      return allFolders
        .filter(folder => folder.parentId === parentId)
        .map(folder => ({
          id: folder.id,
          name: folder.name,
          parentId: folder.parentId,
          color: folder.color,
          level,
          children: buildTree(folder.id, level + 1)
        }));
    };

    return buildTree();
  }

  /**
   * Get flattened folder tree for combobox
   */
  async getFlattenedTree(): Promise<Array<{
    value: string;
    label: string;
    level: number;
    parentId: number | null;
  }>> {
    const tree = await this.getFolderTree();

    const flatten = (nodes: FolderTree[]): Array<{
      value: string;
      label: string;
      level: number;
      parentId: number | null;
    }> => {
      const result: Array<{
        value: string;
        label: string;
        level: number;
        parentId: number | null;
      }> = [];

      for (const node of nodes) {
        result.push({
          value: node.id.toString(),
          label: node.name,
          level: node.level,
          parentId: node.parentId
        });

        if (node.children.length > 0) {
          result.push(...flatten(node.children));
        }
      }

      return result;
    };

    return flatten(tree);
  }
}

export const FolderRepository = new FolderRepositoryClass();
