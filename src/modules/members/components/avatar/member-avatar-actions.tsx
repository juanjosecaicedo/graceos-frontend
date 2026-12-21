"use client";

import { ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import type { MemberAttributes } from "@/modules/members/types/members";
import { MemberAvatarDialog } from "./member-avatar-dialog";
import { MemberAvatarRemoveButton } from "./member-avatar-remove-button";

/** Change or take down a member's picture, for staff who can edit members. */
export function MemberAvatarActions({ memberId, attrs }: { memberId: string; attrs: MemberAttributes }) {
  const { t } = useTranslation();
  const type = attrs.avatar_type ?? "initials";

  return (
    <>
      <MemberAvatarDialog
        memberId={memberId}
        attrs={attrs}
        trigger={
          <Button className="w-full" variant="outline" size="sm">
            <ImageIcon className="mr-2 h-3.5 w-3.5" />
            {t("members.avatar.change")}
          </Button>
        }
      />
      {type !== "initials" && <MemberAvatarRemoveButton memberId={memberId} type={type} />}
    </>
  );
}
