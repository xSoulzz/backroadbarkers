import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const init = readFileSync(new URL('../public/theme-init.js', import.meta.url), 'utf8')
function boot(value, blocked = false) {
  const root = {dataset: {}, style: {}}
  runInNewContext(init, {
    document: {documentElement: root},
    localStorage: {getItem: key => {
      assert.equal(key, 'barkers-theme')
      if (blocked) throw Error('blocked')
      return value
    }},
  })
  return root
}

test('current and legacy saved night modes initialize before rendering', () => {
  for (const root of [boot('night'), boot('evergreen')]) {
    assert.equal(root.dataset.theme, 'night')
    assert.equal(root.style.colorScheme, 'dark')
  }
})
test('day preference and blocked storage fall back safely', () => {
  for (const root of [boot('day'), boot('cream'), boot(null), boot('unexpected'), boot(null, true)]) {
    assert.equal(root.dataset.theme, 'day')
    assert.equal(root.style.colorScheme, 'light')
  }
})

function luminance(hex) {
  const [r,g,b] = hex.slice(1).match(/../g).map(v => parseInt(v, 16)/255)
    .map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
  return .2126*r + .7152*g + .0722*b
}
function contrast(a,b) {
  const x = luminance(a), y = luminance(b)
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
}
function palette(file) {
  const css = readFileSync(new URL('../src/'+file, import.meta.url), 'utf8')
  return Object.fromEntries([...css.matchAll(/--([a-z]+):\s*#([a-f0-9]{3,6});/g)]
    .map(([,name,value]) => [name, '#' + (value.length === 3 ? value.replace(/./g, '$&$&') : value)]))
}
test('day and night text pass 4.5:1 contrast on the new palette', () => {
  const day = palette('index.css')
  const night = {...day, ...palette('Night.css')}
  for (const theme of [day, night]) {
    for (const foreground of ['ink','muted','accent']) {
      for (const background of ['paper','card','tint']) {
        assert.ok(contrast(theme[foreground],theme[background]) >= 4.5, foreground+' on '+background)
      }
    }
    assert.ok(contrast(theme.purple, '#ffffff') >= 4.5)
    assert.ok(contrast(theme.black, theme.lilac) >= 4.5)
  }
})
