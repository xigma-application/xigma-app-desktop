import { type TFileKind } from '../../../shared/types';
import { getAppUrl } from '../../tabs/utils/getAppUrl';
import { FILE_KIND_APPS, FILE_LINK_PATHS } from '../constants';

type TFileLink = { key: string; kind: TFileKind; name: string };

// Same url as getFileUrl in @xigma/utils: every character but letters and digits becomes a dash in the slug.
export const getFileUrl = ({ key, kind, name }: TFileLink): string =>
  getAppUrl(FILE_KIND_APPS[kind], `/${FILE_LINK_PATHS[kind]}/${encodeURIComponent(key)}/${name.replace(/[^A-Za-z0-9]/g, '-')}`);
