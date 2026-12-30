/**
 * Public recommendation summaries.
 * The original PDFs are intentionally not exposed as downloadable assets.
 */

export type RecommendationType = 'academic' | 'professional' | 'formal'

export interface Recommendation {
  id: 'vbgroup-abner' | 'david-moreno' | 'vbgroup-formal' | 'satec-luis'
  name: string
  roleKey: string
  organization: string
  relationshipKey: string
  /** `YYYY-MM` */
  date: string
  type: RecommendationType
  summaryKey: string
  strengthKeys: string[]
}

export const RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'satec-luis',
    name: 'Luis del Otero Sevillano',
    roleKey: 'recommendations.satec-luis.role',
    organization: 'SATEC',
    relationshipKey: 'recommendations.satec-luis.relationship',
    date: '2026-07',
    type: 'professional',
    summaryKey: 'recommendations.satec-luis.summary',
    strengthKeys: [
      'recommendations.satec-luis.strengths.learning',
      'recommendations.satec-luis.strengths.teamwork',
      'recommendations.satec-luis.strengths.adaptability',
      'recommendations.satec-luis.strengths.attitude',
    ],
  },
  {
    id: 'vbgroup-abner',
    name: 'Abner Alejandro Magaña H.',
    roleKey: 'recommendations.vbgroup-abner.role',
    organization: 'VBGroup',
    relationshipKey: 'recommendations.vbgroup-abner.relationship',
    date: '2026-01',
    type: 'professional',
    summaryKey: 'recommendations.vbgroup-abner.summary',
    strengthKeys: [
      'recommendations.vbgroup-abner.strengths.backend',
      'recommendations.vbgroup-abner.strengths.cloud',
      'recommendations.vbgroup-abner.strengths.autonomy',
      'recommendations.vbgroup-abner.strengths.attitude',
    ],
  },
  {
    id: 'david-moreno',
    name: 'David Moreno Lumbreras',
    roleKey: 'recommendations.david-moreno.role',
    organization: 'Universidad Rey Juan Carlos',
    relationshipKey: 'recommendations.david-moreno.relationship',
    date: '2025-07',
    type: 'academic',
    summaryKey: 'recommendations.david-moreno.summary',
    strengthKeys: [
      'recommendations.david-moreno.strengths.autonomy',
      'recommendations.david-moreno.strengths.method',
      'recommendations.david-moreno.strengths.communication',
      'recommendations.david-moreno.strengths.collaboration',
    ],
  },
  {
    id: 'vbgroup-formal',
    name: 'VBGroup',
    roleKey: 'recommendations.vbgroup-formal.role',
    organization: 'VB Group S.L.',
    relationshipKey: 'recommendations.vbgroup-formal.relationship',
    date: '2026-01',
    type: 'formal',
    summaryKey: 'recommendations.vbgroup-formal.summary',
    strengthKeys: [
      'recommendations.vbgroup-formal.strengths.commitment',
      'recommendations.vbgroup-formal.strengths.it',
      'recommendations.vbgroup-formal.strengths.reference',
    ],
  },
]
