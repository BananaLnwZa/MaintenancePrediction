exports.calculatePercentages = (values, thresholds) => {
  const result = {}

  for (const key in thresholds) {
    result[key] = Math.round(
      (values[key] / thresholds[key]) * 100
    )
  }

  return result
}