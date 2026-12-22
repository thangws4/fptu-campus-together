const actualNow = Date.now
const start = actualNow()
const dayLength = 24 * 60 * 1000
const minute = process.argv.includes('wildlife-night') ? 22 * 60 : 12 * 60
const shift = minute * 1000 - start % dayLength
Date.now = () => actualNow() + shift
