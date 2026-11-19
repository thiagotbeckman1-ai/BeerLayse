'use client';

import { useRef, useState } from 'react';
import { Camera, ImagePlus, X } from 'lucide-react';

type Props = {
  image: string | null;
  disabled?: boolean;
  onSelect: (file: File) => void;
  onClear: () => void;
};

export default function ImageUploader({ image, disabled, onSelect, onClear }: Props) {
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handle = (files: FileList | null) => {
    const file = files?.[0];
    if (file && file.type.startsWith('image/')) onSelect(file);
  };

  if (image) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-malt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="Foto da cerveja selecionada" className="max-h-[28rem] w-full object-contain" />
        {!disabled && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-bottle/90 px-3 py-2 text-sm text-foam"
          >
            <X className="h-4 w-4" aria-hidden /> Trocar foto
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files); }}
      className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
        dragging ? 'border-amber bg-amber/10' : 'border-bottle/30 bg-foam-dim'
      }`}
    >
      <p className="font-display text-xl font-semibold">Fotografe o rótulo</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-malt/70">
        Enquadre o rótulo inteiro, com boa luz. Você também pode arrastar uma imagem para cá.
      </p>
      <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          className="flex items-center justify-center gap-2 rounded-full bg-bottle px-5 py-3 font-medium text-foam hover:bg-bottle-soft"
        >
          <Camera className="h-5 w-5" aria-hidden /> Usar câmera
        </button>
        <button
          type="button"
          onClick={() => galleryRef.current?.click()}
          className="flex items-center justify-center gap-2 rounded-full border border-bottle px-5 py-3 font-medium text-bottle hover:bg-bottle/5"
        >
          <ImagePlus className="h-5 w-5" aria-hidden /> Escolher da galeria
        </button>
      </div>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => handle(e.target.files)} />
      <input ref={galleryRef} type="file" accept="image/*" hidden onChange={(e) => handle(e.target.files)} />
    </div>
  );
}
