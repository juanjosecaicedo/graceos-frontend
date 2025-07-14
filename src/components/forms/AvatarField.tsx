import {ChangeEventHandler, useEffect, useId, useState} from "react";
import {TrashIcon, UploadIcon} from "lucide-react";
import {Button} from "@/components/ui/button";

export default function AvatarField() {
  const [avatarImage, setAvatarImage] = useState<null | string>(null)
  useEffect(() => {
    const userAvatar = "/placeholder-user.jpg"
    setAvatarImage(userAvatar)
  }, [])

  const handleAvatarUpload = (event: any) => {
    const file = event.target.files?.[0]

    if (file) {
      const imageUrl = URL.createObjectURL(file)
      setAvatarImage(imageUrl)
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64String = reader.result as string
        console.log(base64String)
      }
      reader.readAsDataURL(file)
    }
  }
  const handleAvatarDelete = () => {
    setAvatarImage(null)
  }

  const id = useId()
  console.log(id)
  return (
    <div className="relative w-32 h-32 rounded-full overflow-hidden">
      {avatarImage ? (
        <img
          src={avatarImage}
          alt="User Avatar"
          width={120}
          height={120}
          className="w-full h-full object-cover"
          style={{aspectRatio: "120/120", objectFit: "cover"}}
        />
      ) : (
        <div
          className="absolute inset-0 bg-muted/50 flex items-center justify-center group-hover:opacity-100 transition-opacity duration-200">
          <UploadIcon className="w-8 h-8 text-muted-foreground"/>
        </div>
      )}
      <label htmlFor="avatar-upload" className="absolute inset-0 cursor-pointer group">
        <input id="avatar-upload" accept="image/*" type="file" className="sr-only" onChange={handleAvatarUpload}/>
        {avatarImage && (
          <div
            className="absolute inset-0 bg-muted/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <Button variant="ghost" size="icon" className="rounded-full" onClick={handleAvatarDelete}>
              <TrashIcon className="w-6 h-6 text-muted-foreground"/>
            </Button>
          </div>
        )}
      </label>
    </div>
  )
}