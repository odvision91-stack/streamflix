/**
 * Utilitários para trabalhar com URLs do Google Drive
 */

/**
 * Extrai o ID do arquivo de uma URL do Google Drive
 * Suporta diversos formatos de URL do Google Drive
 */
export function extractDriveFileId(url: string): string | null {
  if (!url) return null;

  // Padrões de URL do Google Drive
  const patterns = [
    // https://drive.google.com/file/d/FILE_ID/view
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    // https://drive.google.com/open?id=FILE_ID
    /[?&]id=([a-zA-Z0-9_-]+)/,
    // https://drive.google.com/uc?id=FILE_ID
    /\/uc\?.*id=([a-zA-Z0-9_-]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

/**
 * Converte uma URL do Google Drive para o formato de streaming direto
 * Retorna a URL original se não for possível converter
 */
export function convertDriveUrlToStreamUrl(url: string): string {
  if (!url) return url;

  // Se já estiver no formato correto, retorna
  if (url.includes('/uc?export=download') || url.includes('/uc?export=stream')) {
    return url;
  }

  // Extrai o ID do arquivo
  const fileId = extractDriveFileId(url);
  
  if (!fileId) {
    // Se não conseguir extrair o ID, retorna a URL original
    console.warn('[Google Drive] Não foi possível extrair ID do arquivo da URL:', url);
    return url;
  }

  // Retorna a URL de streaming direto
  // Usando export=download para melhor compatibilidade com players de vídeo
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
}

/**
 * Verifica se uma URL é do Google Drive
 */
export function isDriveUrl(url: string): boolean {
  if (!url) return false;
  return url.includes('drive.google.com') || url.includes('docs.google.com');
}

/**
 * Converte URL do Google Drive se necessário, caso contrário retorna a URL original
 */
export function normalizeVideoUrl(url: string): string {
  if (isDriveUrl(url)) {
    return convertDriveUrlToStreamUrl(url);
  }
  return url;
}
