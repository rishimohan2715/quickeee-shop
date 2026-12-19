interface Props {
  src: string
}

/** Decorative: the product name always sits next to the photo, so the alt text stays empty. */
export function ProductImage({ src }: Props) {
  return <img className="photo" src={src} alt="" loading="eager" decoding="async" width={900} height={900} />
}
