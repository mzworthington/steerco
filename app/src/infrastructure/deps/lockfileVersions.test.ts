import { describe, expect, it } from 'vitest';
import { lockfilePackageVersions } from './lockfileVersions';

describe('lockfile package versions', () => {
  it('drops pnpm peer suffixes, including nested peers, and keeps an unclosed suffix', () => {
    const lockfile = [
      '  left-pad@1.3.0:',
      '  debug@4.4.3(supports-color@10.2.2):',
      '  babel-plugin-polyfill-corejs2@0.4.17(@babel/core@7.29.7(supports-color@10.2.2))(supports-color@10.2.2):',
      '  broken@1.0.0(unclosed:',
      '  @scope/pkg@9.1.0(peer@1.0.0):',
    ].join('\n');

    expect(lockfilePackageVersions(lockfile, 'left-pad')).toEqual(['1.3.0']);
    expect(lockfilePackageVersions(lockfile, 'debug')).toEqual(['4.4.3']);
    expect(lockfilePackageVersions(lockfile, 'babel-plugin-polyfill-corejs2')).toEqual(['0.4.17']);
    expect(lockfilePackageVersions(lockfile, 'broken')).toEqual(['1.0.0(unclosed']);
    expect(lockfilePackageVersions(lockfile, '@scope/pkg')).toEqual(['9.1.0']);
  });
});
