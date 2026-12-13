import { useCallback, useState } from 'react';
import { generateFloodPreviewImage, type DemoScenario } from '../data/demoScenarios';
import type { ImageAttachment } from '../types/crisis';
import { compressImageToAttachment } from '../utils/imageProcessor';

/**
 * Manages draft crisis text, location, compressed image attachments, and quick scenario loading.
 */
export function useCrisisDraft() {
  const [text, setText] = useState('');
  const [location, setLocation] = useState('');
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);

  const addImages = useCallback(
    async (files: File[]) => {
      setMediaError(null);
      const slots = Math.max(0, 4 - images.length);
      if (slots === 0) {
        setMediaError('Maximum 4 photos allowed per report.');
        return;
      }
      const next: ImageAttachment[] = [];
      for (const file of files.slice(0, slots)) {
        try {
          next.push(await compressImageToAttachment(file));
        } catch (err) {
          setMediaError(err instanceof Error ? err.message : 'Unable to attach image.');
        }
      }
      if (next.length > 0) setImages((prev) => [...prev, ...next].slice(0, 4));
    },
    [images.length],
  );

  const removeImage = useCallback((index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const applyScenario = useCallback((scenario: DemoScenario) => {
    setActiveScenarioId(scenario.id);
    setText(scenario.text);
    setLocation(scenario.location);
    setMediaError(null);
    if (scenario.includeFloodPhoto) {
      const demoImg = generateFloodPreviewImage();
      setImages(demoImg ? [demoImg] : []);
    } else {
      setImages([]);
    }
  }, []);

  return {
    text,
    setText,
    location,
    setLocation,
    images,
    mediaError,
    activeScenarioId,
    addImages,
    removeImage,
    applyScenario,
  };
}
