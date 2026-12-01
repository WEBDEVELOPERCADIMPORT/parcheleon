// src/actions/stores/searchStores.action.ts
import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';
import placesData from '../../data/places/places.json';
import storesData from '../../data/stores/stores.data.json';
import type { Lang } from '../../i18n/config.i18n';

/**
 * Base interface matching src/data/places/places.json
 */
export interface PlaceItem {
  id: string;
  name: string;
  address: string;
  zipCode: string;
}

export interface StoreItem extends PlaceItem {
  type: 'physical' | 'online';
  city: string;
  state: string;
  localizedAddress: Record<Lang, string>;
  url: string;
  logo: string;
}

export interface SearchStoresResult {
  message: string;
  data: StoreItem[];
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function mapPlacesToStores(places: PlaceItem[]): StoreItem[] {
  return places.map((place) => {
    const mapsQuery = encodeURIComponent(`${place.name}, ${place.address} ${place.zipCode}`);
    return {
      id: `place-${place.id}`,
      name: place.name,
      address: place.address,
      zipCode: place.zipCode,
      type: 'physical',
      city: '',
      state: '',
      localizedAddress: {
        es: place.address,
        en: place.address,
      },
      url: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
      logo: '/images/stores/parche-leon-logo.png',
    };
  });
}

export const searchStores = defineAction({
  input: z.object({
    query: z.string().default(''),
    type: z.enum(['all', 'physical', 'online']).optional().default('all'),
    source: z.enum(['places', 'all']).optional().default('all'),
    limit: z.number().int().positive().max(500).optional(),
  }),
  handler: async ({ query, type, source, limit }): Promise<SearchStoresResult> => {
    const placesList = mapPlacesToStores((placesData.places || []) as PlaceItem[]);
    const rawStores =
      source === 'places'
        ? []
        : (storesData.stores || []).map((s) => ({
            id: s.id,
            name: s.name,
            address: s.address.es,
            zipCode: s.zipCode,
            type: s.type as 'physical' | 'online',
            city: s.city,
            state: s.state,
            localizedAddress: s.address as Record<Lang, string>,
            url: s.url,
            logo: s.logo,
          }));

    const allStores: StoreItem[] = [...placesList, ...rawStores];
    const normalizedQuery = normalizeText(query);

    let filtered = allStores.filter((store) => {
      if (type !== 'all' && store.type !== type) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const searchable = [
        store.name,
        store.address,
        store.zipCode,
        store.city,
        store.state,
        store.localizedAddress.es,
        store.localizedAddress.en,
      ]
        .map(normalizeText)
        .join(' ');

      return searchable.includes(normalizedQuery);
    });

    if (limit && filtered.length > limit) {
      filtered = filtered.slice(0, limit);
    }

    return {
      message:
        filtered.length > 0
          ? `${filtered.length} stores found`
          : 'No stores found',
      data: filtered,
    };
  },
});
