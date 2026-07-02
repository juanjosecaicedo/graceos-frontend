import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { TrashIcon, UploadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AvatarField() {
  const [avatarImage, setAvatarImage] = useState<null | string>("/placeholder-user.jpg")

  const handleAvatarUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (file) {
      const imageUrl = URL.createObjectURL(file)
      setAvatarImage(imageUrl)
    }
  }
  const handleAvatarDelete = () => {
    setAvatarImage(null)
  }

  return (
    <div className="relative w-32 h-32 rounded-full overflow-hidden">
      {avatarImage ? (
        <Image
          src={avatarImage}
          alt="User Avatar"
          width={120}
          height={120}
          unoptimized
          className="w-full h-full object-cover"
          style={{ aspectRatio: "120/120", objectFit: "cover" }}
        />
      ) : (
        <div
          className="absolute inset-0 bg-muted/50 flex items-center justify-center group-hover:opacity-100 transition-opacity duration-200">
          <UploadIcon className="w-8 h-8 text-muted-foreground" />
        </div>
      )}
      <label htmlFor="avatar-upload" className="absolute inset-0 cursor-pointer group">
        <input id="avatar-upload" accept="image/*" type="file" className="sr-only" onChange={handleAvatarUpload} />
        {avatarImage && (
          <div
            className="absolute inset-0 bg-muted/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <Button variant="ghost" size="icon" className="rounded-full" onClick={handleAvatarDelete}>
              <TrashIcon className="w-6 h-6 text-muted-foreground" />
            </Button>
          </div>
        )}
      </label>
    </div>
  )
}