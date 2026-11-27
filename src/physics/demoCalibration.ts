/** Internal demo-only experiments; not exported by the package/public API. */
export const DEMO_CALIBRATIONS = {
  'experimental-3': {friction:.01,restitution:.85,linearDamping:.015,angularDamping:.02},
  'experimental-5': {friction:.005,restitution:.905,linearDamping:.01,angularDamping:.015},
} as const;
export type DemoCalibration = keyof typeof DEMO_CALIBRATIONS;
