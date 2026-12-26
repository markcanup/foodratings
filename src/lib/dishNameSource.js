export function defaultDishNameSource(components, selectedKeys) {
  const selectedComponents = components.filter(component => selectedKeys.includes(component.key))
  if (selectedComponents.some(component => component.kind === 'menu_item')) return 'menu-item-name'
  return selectedComponents.find(component => component.kind === 'customization')?.key || ''
}
