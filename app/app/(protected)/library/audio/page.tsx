import { MemberPageIntro } from "@/components/app/member-page-intro";
import { MemberShell } from "@/components/app/member-shell";
import { LibraryAudio } from "@/components/library/library-audio";

export default function LibraryAudioPage() {
  return (
    <MemberShell>
      <MemberPageIntro
        title="Stimme üben"
        description="Wähle deine Stimme und tippe auf „Abspielen“."
      />
      <LibraryAudio />
    </MemberShell>
  );
}
