export const sortUsers = (items) =>
  [...items].sort((left, right) => {
    if (left.createdAtMs !== right.createdAtMs) {
      return left.createdAtMs - right.createdAtMs
    }

    return left.name.localeCompare(right.name, 'ko')
  })

export const buildLatestPostsMap = (posts) => {
  const postMap = new Map()

  posts.forEach((item) => {
    const key = item.userId ?? item.name
    const saved = postMap.get(key)

    if (!saved || (item.hourSlot ?? 0) > (saved.hourSlot ?? 0)) {
      postMap.set(key, item)
    }
  })

  return postMap
}

export const buildPostsMapBySlot = (posts) => {
  const slotMap = new Map()

  posts.forEach((item) => {
    const slot = item.hourSlot
    if (slot == null) {
      return
    }

    if (!slotMap.has(slot)) {
      slotMap.set(slot, new Map())
    }

    const perUserMap = slotMap.get(slot)
    const key = item.userId ?? item.name
    perUserMap.set(key, item)
  })

  return slotMap
}
