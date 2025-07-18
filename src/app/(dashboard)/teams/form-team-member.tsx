import {Dialog} from "@/components/ui/dialog";
import {Dispatch, SetStateAction} from "react";

interface Props {
  isDialogOpenMember: boolean
  setIsDialogOpenMember: Dispatch<SetStateAction<boolean>>
  selectedTeamId: number | null
  setSelectedTeamId: Dispatch<SetStateAction<boolean>>
}

export default function FormTeamMember() {

  const fetchMembers = async () => {
    try {
      
    } catch (e) {
      
    }
  }

  return (
    <Dialog></Dialog>
  )
}