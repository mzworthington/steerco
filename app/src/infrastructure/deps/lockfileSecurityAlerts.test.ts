import { describe, expect, it } from 'vitest';
import { isAtLeast, lockfilePackageVersions, readAppLockfile } from './lockfileVersions';

const PATCHED_JS_YAML_V3 = '3.15.2';
const PATCHED_JS_YAML_V4 = '4.3.2';

function jsYamlIsPatched(version: string): boolean {
  const major = Number(version.split('.')[0] ?? 0);
  if (major <= 3) {
    return isAtLeast(version, PATCHED_JS_YAML_V3);
  }
  if (major === 4) {
    return isAtLeast(version, PATCHED_JS_YAML_V4);
  }
  return true;
}

function expectMinimumVersion(lockfile: string, name: string, minimum: string): void {
  const versions = lockfilePackageVersions(lockfile, name);

  expect(versions.length, name).toBeGreaterThan(0);
  expect(
    versions.every((version) => isAtLeast(version, minimum)),
    `${name} resolved ${versions.join(', ')}`,
  ).toBe(true);
}

describe('pnpm lockfile Dependabot security pins', () => {
  const lockfile = readAppLockfile();

  it('resolves js-yaml to a release that counts empty merge sources', () => {
    const versions = lockfilePackageVersions(lockfile, 'js-yaml');

    expect(versions.length).toBeGreaterThan(0);
    expect(versions.every(jsYamlIsPatched)).toBe(true);
  });

  it('drops extract-zip so symlink archive writes cannot land', () => {
    expect(lockfilePackageVersions(lockfile, 'extract-zip')).toEqual([]);
  });

  it('resolves basic-ftp past the MLSD __proto__ fact crash', () => {
    expectMinimumVersion(lockfile, 'basic-ftp', '6.2.4');
  });

  it('resolves get-uri to the release that depends on patched basic-ftp', () => {
    expectMinimumVersion(lockfile, 'get-uri', '8.0.2');
  });

  it('resolves qs past the Express query-string DoS releases', () => {
    expectMinimumVersion(lockfile, 'qs', '6.16.0');
  });

  it('resolves the October 2026 transitive advisories', () => {
    const pinned = [
      ['undici', '8.10.2'],
      ['dompurify', '3.4.17'],
      ['fast-uri', '4.2.3'],
      ['serialize-javascript', '7.1.3'],
      ['ip-address', '10.7.4'],
      ['body-parser', '1.20.9'],
      ['zod', '4.6.6'],
    ] as const;

    for (const [name, minimum] of pinned) {
      const sameMajor = lockfilePackageVersions(lockfile, name).filter(
        (version) => version.split('.')[0] === minimum.split('.')[0],
      );

      expect(sameMajor.length, name).toBeGreaterThan(0);
      expect(
        sameMajor.every((version) => isAtLeast(version, minimum)),
        `${name} resolved ${sameMajor.join(', ')}`,
      ).toBe(true);
    }

    expect(
      lockfilePackageVersions(lockfile, 'undici')
        .filter((version) => version.split('.')[0] === '7')
        .every((version) => isAtLeast(version, '7.30.1')),
      'undici 7 stays on the GHSA-patched 7.30.1 line when it is still present',
    ).toBe(true);

    expect(
      lockfilePackageVersions(lockfile, 'zod').every((version) => isAtLeast(version, '4.6.6')),
      'zod 3 stays inside GHSA-mrhx-c7xc-m3w5 (< 4.6.6)',
    ).toBe(true);
  });
});
