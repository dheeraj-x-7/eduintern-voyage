import type { LearningMaterial } from '@/types/academic'

export type MaterialCardRoute =
  | { type: 'viewer'; to: string }
  | { type: 'locked'; reason: 'premium' }

/**
 * Every published, non-premium material opens in the in-app viewer: YouTube
 * links are embedded, uploaded files stream through signed URLs, and anything
 * else gets an explicit external action. Premium content stays locked in V1.
 *
 * Registered-only materials are routed to the viewer even for signed-out
 * visitors, because the viewer is what sends them to sign in and returns them to
 * the material afterwards.
 */
export function createMaterialCardRoute(material: LearningMaterial, unitPath: string): MaterialCardRoute {
  if (material.accessLevel === 'premium') {
    return { type: 'locked', reason: 'premium' }
  }

  return { type: 'viewer', to: `${unitPath}/material/${material.slug}` }
}
