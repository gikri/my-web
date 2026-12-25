'use server';

import { v4 as uuidv4 } from 'uuid';
import { cookies } from 'next/headers';
import { writeFile, readdir, unlink, lstat, mkdir } from 'fs/promises';
import { join } from 'path';
import { createShareToken, verifyShareToken, sessionSeconds, isSharedFile, downloadUrl } from './share';

const MAX_FILES = 3;
const uploadDir = join(process.cwd(), 'uploads');
const cookieName = 'share_session';
const unauthorized = { unauthorized: true, error: '비밀번호를 다시 입력하세요.' } as const;

async function hasSession() {
  const cookie = (await cookies()).get(cookieName);
  return verifyShareToken(cookie?.value ?? '', process.env.SHARE_PASSWORD ?? '');
}

export async function verifyPassword(password: string) {
  const secret = process.env.SHARE_PASSWORD;
  if (!secret || password !== secret) return { error: '비밀번호가 일치하지 않습니다.' };
  (await cookies()).set(cookieName, createShareToken(secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/share',
    maxAge: sessionSeconds,
  });
  return { success: true };
}

async function listFiles() {
  await mkdir(uploadDir, { recursive: true });
  const entries = await readdir(uploadDir, { withFileTypes: true });
  return entries.filter(entry => entry.isFile() && isSharedFile(entry.name));
}

export async function getFiles() {
  if (!await hasSession()) return unauthorized;
  try {
    const entries = await listFiles();
    const files = await Promise.all(entries.map(async ({ name }) => {
      const stats = await lstat(join(uploadDir, name));
      return {
        fileName: name,
        originalName: name.slice(37),
        size: stats.size,
        createdAt: stats.birthtimeMs,
        downloadUrl: downloadUrl(name),
      };
    }));
    return { files: files.sort((a, b) => b.createdAt - a.createdAt) };
  } catch (error) {
    console.error('Error reading files:', error);
    return { error: '파일 목록을 불러오지 못했습니다.' };
  }
}

export async function deleteFile(fileName: string) {
  if (!await hasSession()) return unauthorized;
  if (!isSharedFile(fileName)) return { error: '올바르지 않은 파일명입니다.' };

  try {
    await unlink(join(uploadDir, fileName));
    return { success: true };
  } catch (error) {
    console.error('Error deleting file:', error);
    return { error: '파일을 삭제하지 못했습니다.' };
  }
}

export async function uploadFile(formData: FormData) {
  if (!await hasSession()) return unauthorized;
  const file = formData instanceof FormData && formData.get('file');
  if (!file || typeof file === 'string') return { error: '파일을 선택하세요.' };
  const fileName = uuidv4() + '-' + file.name;
  if (!isSharedFile(fileName)) return { error: '올바르지 않은 파일명입니다.' };

  try {
    const entries = await listFiles();
    if (entries.length >= MAX_FILES) {
      return { error: `최대 ${MAX_FILES}개까지만 업로드 가능합니다.` };
    }
    await writeFile(join(uploadDir, fileName), file.stream(), { flag: 'wx' });
    return { success: true };
  } catch (error) {
    console.error('Error saving file:', error);
    return { error: '파일을 저장하지 못했습니다.' };
  }
}
