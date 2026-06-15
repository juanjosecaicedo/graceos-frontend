import { Mail, MapPin } from "lucide-react";
import Link from "next/link";

interface Porps {
  name: string;
  address: string;
  email?: string | null;
  id?: string | number | null;
}


export default function CellChurch({ name, address, email, id = null }: Porps) {
  return (
    <div>
      <div className="font-medium text-nowrap">
        {id ? (
          <Link href={`/churches/${id}`} className="hover:underline hover:text-primary">
            {name}
          </Link>
        ) : name}
      </div>
      <div className="text-sm text-muted-foreground flex items-center text-nowrap">
        <MapPin className="mr-1 h-3 w-3" />
        {address}
      </div>
      <div className="text-sm text-muted-foreground flex items-center text-nowrap">
        <Mail className="mr-1 h -3 w-3" />
        {email || "Sin correo"}
      </div>
    </div>
  )
}