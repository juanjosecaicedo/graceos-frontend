"use client";

import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface NewsImageModalProps {
  previewImage: { url: string; title: string } | null;
  onClose: () => void;
}

export function NewsImageModal({ previewImage, onClose }: NewsImageModalProps) {
  return (
    <Dialog open={!!previewImage} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-3xl p-2 bg-background border-border">
        <DialogHeader className="px-3 pt-2 pb-0">
          <DialogTitle className="text-sm font-semibold truncate">
            {previewImage?.title}
          </DialogTitle>
        </DialogHeader>
        {previewImage && (
          <div className="relative w-full h-[75vh] max-h-[600px] overflow-hidden rounded-lg bg-black/90 flex items-center justify-center">
            <Image
              src={previewImage.url}
              alt={previewImage.title}
              fill
              className="object-contain"
              unoptimized
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

