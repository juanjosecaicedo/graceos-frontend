import {
  ChevronRightIcon,
  Mail,
  MapPin,
  SquareArrowOutUpRight,
} from "lucide-react";
import Link from "next/link";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import { FrameHeader, FrameTitle } from "./reui/frame";

interface Porps {
  name: string;
  address: string;
  email?: string | null;
  id?: string | number | null;
}

export default function CellChurch({ name, address, email, id = null }: Porps) {
  return (
    <Collapsible>
      <CollapsibleTrigger className="flex items-center justify-between">
        <FrameHeader className="flex grow flex-row items-center justify-between gap-1.5 py-1!">
          <FrameTitle className="text-sm font-medium">{name}</FrameTitle>
          <div className="hover:border-border ml-auto cursor-pointer">
            <ChevronRightIcon
              aria-hidden="true"
              className="text-muted-foreground size-4 transition-transform in-aria-expanded:rotate-90"
            />
          </div>
        </FrameHeader>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="text-sm text-muted-foreground flex items-center text-nowrap">
          <MapPin className="mr-1 h-3 w-3" />
          {address}
        </div>
        <div className="text-sm text-muted-foreground flex items-center text-nowrap">
          <Mail className="mr-1 h -3 w-3" />
          {email || "Sin correo"}
        </div>
        <div className="font-medium text-nowrap">
          {id && (
            <Link
              href={`/churches/${id}`}
              className="hover:underline hover:text-primary"
            >
              <SquareArrowOutUpRight size={14} />
            </Link>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
