import { EModelEndpoint, configSchema } from 'librechat-data-provider';
import type { AppConfig } from '@librechat/data-schemas';
import { getOpenAIEndpointParameters } from './parameters';
import { getOpenAIConfig } from './config';

describe('getOpenAIEndpointParameters', () => {
  it("returns the native OpenAI endpoint's own addParams and dropParams", () => {
    const appConfig = {
      endpoints: {
        [EModelEndpoint.openAI]: { addParams: { zdrEnabled: true }, dropParams: ['user'] },
      },
    } as unknown as AppConfig;

    expect(getOpenAIEndpointParameters(appConfig, EModelEndpoint.openAI, 'gpt-5')).toEqual({
      addParams: { zdrEnabled: true },
      dropParams: ['user'],
    });
  });

  it('returns none when the native OpenAI endpoint sets none', () => {
    const appConfig = { endpoints: { [EModelEndpoint.openAI]: {} } } as unknown as AppConfig;

    expect(getOpenAIEndpointParameters(appConfig, EModelEndpoint.openAI)).toEqual({
      addParams: undefined,
      dropParams: undefined,
    });
  });

  it("never gives another endpoint the native OpenAI endpoint's parameters", () => {
    const appConfig = {
      endpoints: { [EModelEndpoint.openAI]: { addParams: { zdrEnabled: true } } },
    } as unknown as AppConfig;

    expect(getOpenAIEndpointParameters(appConfig, EModelEndpoint.azureOpenAI, 'gpt-5')).toEqual({
      addParams: undefined,
      dropParams: undefined,
    });
  });

  it('turns zdrEnabled on in the LLM config, so the Responses API sends store: false', () => {
    const appConfig = {
      endpoints: { [EModelEndpoint.openAI]: { addParams: { zdrEnabled: true } } },
    } as unknown as AppConfig;

    const { llmConfig } = getOpenAIConfig('test-key', {
      modelOptions: { model: 'gpt-5', useResponsesApi: true },
      ...getOpenAIEndpointParameters(appConfig, EModelEndpoint.openAI, 'gpt-5'),
    });

    expect((llmConfig as Record<string, unknown>).zdrEnabled).toBe(true);
  });
});

describe('openAI endpoint config schema', () => {
  it('keeps addParams and dropParams on the native OpenAI endpoint', () => {
    const parsed = configSchema.parse({
      version: '1.3.0',
      endpoints: {
        [EModelEndpoint.openAI]: { addParams: { zdrEnabled: true }, dropParams: ['user'] },
      },
    });

    expect(parsed.endpoints?.[EModelEndpoint.openAI]).toMatchObject({
      addParams: { zdrEnabled: true },
      dropParams: ['user'],
    });
  });
});
