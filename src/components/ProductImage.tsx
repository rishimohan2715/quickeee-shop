interface Props {
  src: string
  blend: 'multiply' | 'screen'
}

/** Decorative: the product name always sits next to the photo, so the alt text stays empty. */
export function ProductImage({ src, blend }: Props) {
  return (
    <img
      className={`photo photo--${blend}`}
      src={src}
      alt=""
      loading="eager"
      decoding="async"
      width={900}
      height={900}
    />
  )
}
