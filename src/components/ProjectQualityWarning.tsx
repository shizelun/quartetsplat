import { CircleAlert } from 'lucide-react';
import { useI18n } from '../i18n';
import type { ProjectSummary } from '../types/pipeline';

const GOOD_REGISTERED_RATIO = 0.8;
/** Textureless footage can register most images yet barely reconstruct anything. */
export const SPARSE_POINTS_PER_IMAGE = 80;

export interface SparseReconstruction {
  points: number;
  images: number;
}

/** A sparse cloud is only reported when registration itself looked healthy. */
export function sparseReconstruction(project: ProjectSummary, registeredImages?: number | null): SparseReconstruction | null {
  if (project.taskKind === 'import') return null;
  if (project.registeredRatio == null || project.registeredRatio < GOOD_REGISTERED_RATIO) return null;
  const images = registeredImages ?? project.registeredImages ?? null;
  const points = project.points3d;
  if (images == null || images <= 0 || points == null) return null;
  return points / images < SPARSE_POINTS_PER_IMAGE ? { points, images } : null;
}

/** Persisted registration and point counts are the only inputs, so old projects warn too. */
export function ProjectQualityWarning({ project, registeredImages }: { project: ProjectSummary; registeredImages?: number | null }) {
  const { t, formatNumber } = useI18n();
  if (project.taskKind === 'import') return null;
  if (project.registeredRatio != null && project.registeredRatio < GOOD_REGISTERED_RATIO) {
    return <p className="project-quality-warning" role="status"><CircleAlert size={13} />{t('result.lowRegistration', { value: (project.registeredRatio * 100).toFixed(1) })}</p>;
  }
  const sparse = sparseReconstruction(project, registeredImages);
  if (!sparse) return null;
  return <p className="project-quality-warning" role="status"><CircleAlert size={13} />{t('result.sparsePoints', {
    points: formatNumber(sparse.points), images: formatNumber(sparse.images),
  })}</p>;
}
