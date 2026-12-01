export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

// حركة "بتعدّي الحد وترجع" (بتدي إحساس مرن للظهور)
export const easeOutBack = (t: number) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}