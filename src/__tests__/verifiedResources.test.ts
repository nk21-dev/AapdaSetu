import { describe, expect, it } from 'vitest';
import {
  VERIFIED_RESOURCES,
  buildMapsSearchUrl,
  getVerifiedResourcesByKeys,
} from '../data/verifiedResources';
import { isSafeHref } from '../utils/validators';

describe('verified Indian emergency resource directory', () => {
  it('contains exact audited Indian national disaster and emergency helplines', () => {
    const resolved = getVerifiedResourcesByKeys([
      'erss_112',
      'ambulance_108',
      'fire_101',
      'sdma_1070',
      'ndma_1078',
      'ndrf_helpline',
      'childline_1098',
      'missing_child_portal',
    ]);

    const byKey = new Map(resolved.map((item) => [item.key, item]));
    expect(byKey.get('erss_112')?.phone).toBe('112');
    expect(byKey.get('ambulance_108')?.phone).toBe('108');
    expect(byKey.get('fire_101')?.phone).toBe('101');
    expect(byKey.get('sdma_1070')?.phone).toBe('1070');
    expect(byKey.get('ndma_1078')?.phone).toBe('011-1078');
    expect(byKey.get('ndma_1078')?.url).toBe('https://ndma.gov.in');
    expect(byKey.get('ndrf_helpline')?.phone).toBe('+91-9711077372');
    expect(byKey.get('ndrf_helpline')?.url).toBe('https://www.ndrf.gov.in');
    expect(byKey.get('childline_1098')?.phone).toBe('1098');
    expect(byKey.get('childline_1098')?.url).toBe('https://www.childlineindia.org');
    expect(byKey.get('missing_child_portal')?.url).toBe('https://trackthemissingchild.gov.in');
  });

  it('ensures every directory phone and URL passes strict safe-href validation', () => {
    for (const resource of VERIFIED_RESOURCES) {
      if (resource.phone) expect(isSafeHref(`tel:${resource.phone}`)).toBe(true);
      if (resource.url) expect(isSafeHref(resource.url)).toBe(true);
    }
  });

  it('deduplicates requested resource keys and builds encoded Google Maps URLs', () => {
    const deduped = getVerifiedResourcesByKeys(['erss_112', 'erss_112', 'ambulance_108']);
    expect(deduped).toHaveLength(2);

    const mapsUrl = buildMapsSearchUrl('Government Hospital', 'Ward 4 & Bus Stand');
    expect(mapsUrl.startsWith('https://www.google.com/maps/search/?api=1&query=')).toBe(true);
    expect(isSafeHref(mapsUrl)).toBe(true);
  });
});
