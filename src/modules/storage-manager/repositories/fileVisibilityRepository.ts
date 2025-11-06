import { fileVisibilities } from "@/modules/storage-manager/db-schema/fileVisibilities";
import { BaseRepository } from "@/repositories/baseRepository";
import { eq } from "drizzle-orm";
import { db } from "@/drizzle/db";

class FileVisibilityRepositoryClass extends BaseRepository<typeof fileVisibilities, any, any> {
  constructor() {
    super(fileVisibilities, fileVisibilities.id);
  }

  async listChurchIdsByFile(fileId: number): Promise<number[]> {
    const rows = await db
      .select({ churchId: fileVisibilities.churchId })
      .from(fileVisibilities)
      .where(eq(fileVisibilities.fileId, fileId));
    return rows.map(r => Number(r.churchId));
  }

  async replaceForFile(fileId: number, churchIds: number[]): Promise<void> {
    await db.transaction(async (tx) => {
      await tx.delete(fileVisibilities).where(eq(fileVisibilities.fileId, fileId));
      if (churchIds && churchIds.length > 0) {
        const values = churchIds.map((cid) => ({ fileId, churchId: cid }));
        // @ts-ignore drizzle types for bulk insert
        await tx.insert(fileVisibilities).values(values as any);
      }
    });
  }
}

export const FileVisibilityRepository = new FileVisibilityRepositoryClass();
