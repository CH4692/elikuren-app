import { recordingPart } from "@/lib/voice-options";
import { prisma } from "@/lib/db";
import { canAccessScopedFile, normalizeVoiceLabel } from "@/lib/files";
import type {
  AudioType,
  Role,
  VoiceGroup,
} from "@/lib/generated/prisma/client";
import { hasPermission } from "@/lib/permissions";

function canSeeLibraryEntry(input: {
  isVisible: boolean;
  accessScope: "ALL_MEMBERS" | "VOICE_GROUP_ONLY" | "ADMIN_ONLY";
  voiceGroup: VoiceGroup | null;
  role: Role | string;
  voice: string | null;
}) {
  if (hasPermission(input.role, "PIECE_MANAGE")) return true;
  if (!input.isVisible) return false;
  return canAccessScopedFile({
    accessScope: input.accessScope,
    fileVoiceGroup: input.voiceGroup,
    userRole: input.role,
    userVoice: input.voice,
  });
}

export async function listLibraryScores(input: {
  role: Role | string;
  voice: string | null;
  q?: string;
  /** Filter by Besetzung (VoiceGroup); empty/undefined = all */
  voiceGroup?: VoiceGroup | string | null;
}) {
  const myVoice = normalizeVoiceLabel(input.voice);
  const sheets = await prisma.sheetFile.findMany({
    where: {
      storedFile: { uploadStatus: "READY", deletedAt: null },
      ...(hasPermission(input.role, "PIECE_MANAGE") ? {} : { isVisible: true }),
      ...(input.q
        ? {
            OR: [
              { title: { contains: input.q, mode: "insensitive" } },
              { composer: { contains: input.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { storedFile: true },
    orderBy: [{ title: "asc" }, { createdAt: "desc" }],
  });

  const voiceGroupFilter = input.voiceGroup?.trim() || null;

  return sheets
    .filter((sheet) =>
      canSeeLibraryEntry({
        isVisible: sheet.isVisible,
        accessScope: sheet.accessScope,
        voiceGroup: sheet.voiceGroup,
        role: input.role,
        voice: input.voice,
      }),
    )
    .filter((sheet) => {
      if (!voiceGroupFilter) return true;
      const casting = sheet.voiceGroup ?? "ELIKUREN";
      return casting === voiceGroupFilter;
    })
    .map((sheet) => ({
      id: sheet.id,
      title: sheet.title,
      composer: sheet.composer,
      voice_group: sheet.voiceGroup,
      access_scope: sheet.accessScope,
      is_my_voice: myVoice != null && sheet.voiceGroup === myVoice,
      stored_file_id: sheet.storedFileId,
      original_name: sheet.storedFile.originalName,
      mime_type: sheet.storedFile.mimeType,
      created_at: sheet.createdAt.toISOString(),
    }));
}

export async function listLibraryAudio(input: {
  role: Role | string;
  voice: string | null;
  q?: string;
  myVoiceOnly?: boolean;
  audioType?: AudioType | null;
  /** practice = exclude concert recordings; concerts = only concert recordings */
  section?: "practice" | "concerts" | null;
  concertId?: string | null;
}) {
  const myVoice = normalizeVoiceLabel(input.voice);
  const audios = await prisma.audioFile.findMany({
    where: {
      storedFile: { uploadStatus: "READY", deletedAt: null },
      ...(hasPermission(input.role, "PIECE_MANAGE") ? {} : { isVisible: true }),
      ...(input.section === "concerts"
        ? { audioType: "CONCERT_RECORDING" as const }
        : input.section === "practice"
          ? input.audioType && input.audioType !== "CONCERT_RECORDING"
            ? { audioType: input.audioType }
            : { audioType: { not: "CONCERT_RECORDING" as const } }
          : input.audioType
            ? { audioType: input.audioType }
            : {}),
      ...(input.concertId ? { concertId: input.concertId } : {}),
      ...(input.q
        ? {
            OR: [
              { title: { contains: input.q, mode: "insensitive" } },
              { composer: { contains: input.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      storedFile: true,
      concert: {
        select: { id: true, title: true, slug: true, isCurrent: true },
      },
    },
    orderBy: [{ title: "asc" }, { createdAt: "desc" }],
  });

  return audios
    .filter((audio) =>
      canSeeLibraryEntry({
        isVisible: audio.isVisible,
        accessScope: audio.accessScope,
        voiceGroup: audio.voiceGroup,
        role: input.role,
        voice: input.voice,
      }),
    )
    .filter((audio) => {
      if (!input.myVoiceOnly || !myVoice) return true;
      const part = recordingPart(audio.audioType, audio.voiceGroup);
      return part
        ? part === myVoice
        : audio.voiceGroup === myVoice || audio.voiceGroup == null;
    })
    .map((audio) => ({
      id: audio.id,
      title: audio.title,
      composer: audio.composer,
      audio_type: audio.audioType,
      voice_group: audio.voiceGroup,
      access_scope: audio.accessScope,
      is_my_voice:
        myVoice != null &&
        recordingPart(audio.audioType, audio.voiceGroup) === myVoice,
      stored_file_id: audio.storedFileId,
      original_name: audio.storedFile.originalName,
      mime_type: audio.storedFile.mimeType,
      duration_seconds: audio.durationSeconds,
      concert_id: audio.concertId,
      concert_title: audio.concert?.title ?? null,
      created_at: audio.createdAt.toISOString(),
    }));
}
