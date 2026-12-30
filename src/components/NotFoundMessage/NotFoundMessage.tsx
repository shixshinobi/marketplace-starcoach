import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { GuideMessage } from "@/components/GuideMessage/GuideMessage";

export function NotFoundMessage() {
  return (
    <GuideMessage
      pose="mahrokh-chest"
      title="این صفحه را پیدا نکردیم"
      text="شاید نشانی آن عوض شده باشد. از بازارچه دوباره آغاز کنید."
    >
      <div>
        <ButtonLink href="/" variant="link">
          رفتن به بازارچه
        </ButtonLink>
      </div>
    </GuideMessage>
  );
}
