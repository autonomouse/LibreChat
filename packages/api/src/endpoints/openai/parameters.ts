import { EModelEndpoint } from 'librechat-data-provider';
import type { AppConfig } from '@librechat/data-schemas';

/** Parameter overrides belong to configured Azure groups and to the native
 * OpenAI endpoint's own config; endpoints.all declares none. Sharing this
 * selection keeps endpoint discovery and actual initialization aligned. */
export function getOpenAIEndpointParameters(
  appConfig: AppConfig | undefined,
  endpoint: string,
  model?: string,
) {
  if (endpoint === EModelEndpoint.openAI) {
    const openAI = appConfig?.endpoints?.[EModelEndpoint.openAI];
    return { addParams: openAI?.addParams, dropParams: openAI?.dropParams };
  }
  const azure =
    endpoint === EModelEndpoint.azureOpenAI ? appConfig?.endpoints?.azureOpenAI : undefined;
  const groupName = model ? azure?.modelGroupMap[model]?.group : undefined;
  const group = groupName ? azure?.groupMap[groupName] : undefined;
  return { addParams: group?.addParams, dropParams: group?.dropParams };
}
