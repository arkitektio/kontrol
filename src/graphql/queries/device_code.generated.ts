import type * as Types from '../../api/types';
import type { DocumentNode } from 'graphql';
import { DeviceCodeFragmentDoc } from '../fragments/device_code.generated';
import { PotentialSettingBindingFragmentDoc } from '../fragments/setting.generated';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type DeviceCodeByCodeQueryVariables = Types.Exact<{
  code: Types.Scalars['String']['input'];
}>;

export type DeviceCodeByCodeQuery = { __typename?: 'Query', deviceCodeByCode: { __typename?: 'ManagementDeviceCode', id: string, code: string, stagingKind: string, mode: string, redirectUri?: string | null, requestAuthKey: boolean, stagingManifest?: { __typename?: 'ManagementStagingManifest', identifier: string, version: string, hasNodeId: boolean, logo?: string | null, description?: string | null, repoUrl?: string | null, scopes: Array<string>, requirements: Array<{ __typename?: 'ManagementStagingRequirement', key: string, service: string, optional: boolean, description?: string | null, version?: string | null }>, publicSources?: Array<{ __typename?: 'ManagementStagingPublicSource', kind: string, url: string }> | null } | null, client?: { __typename?: 'ManagementClient', id: string, kind: Types.ClientKind, name: string, release?: { __typename?: 'ManagementRelease', version: any, scopes: Array<string>, app: { __typename?: 'ManagementApp', identifier: any } } | null } | null, priorAuthorizations: Array<{ __typename?: 'ManagementPriorAuthorization', version: string, scopes: Array<string>, authorizedAt: any, lastSeenAt?: any | null, accessState: Types.PriorAccessState, hub: { __typename?: 'ManagementHub', id: string, name: string, organization: { __typename?: 'ManagementOrganization', id: string, name?: string | null } }, client: { __typename?: 'ManagementClient', id: string, name: string } }> } };

export type ValidateDeviceCodeQueryVariables = Types.Exact<{
  deviceCode: Types.Scalars['ID']['input'];
  hub: Types.Scalars['ID']['input'];
  code: Types.Scalars['String']['input'];
}>;

export type ValidateDeviceCodeQuery = { __typename?: 'Query', validateDeviceCode: { __typename?: 'ValidationResult', valid: boolean, reason?: string | null, existingDevice?: { __typename?: 'ManagementDevice', id: string, name?: string | null } | null, settings: Array<{ __typename?: 'PotentialSettingBinding', key: string, kind?: string | null, description?: string | null, secret: boolean, optional: boolean, hasDefault: boolean, ambiguous: boolean, blocks: boolean, serviceInstance?: { __typename?: 'ManagementServiceInstance', id: string, instanceId: string } | null, candidates: Array<{ __typename?: 'SettingCandidate', id: string, name: string, secret: boolean, last4?: string | null, value?: string | null, organizationValue: boolean }>, picked?: { __typename?: 'SettingCandidate', id: string } | null }>, mappings: Array<{ __typename?: 'PotentialMapping', key: string, wantsVersion?: string | null, satisfied?: boolean | null, serviceInstance?: { __typename?: 'ManagementServiceInstance', id: string, identifier: string, release: { __typename?: 'ManagementServiceRelease', id: string, version: string } } | null }> } };

export type DeviceCodeReturnAddressQueryVariables = Types.Exact<{
  code: Types.Scalars['String']['input'];
  organization: Types.Scalars['ID']['input'];
}>;

export type DeviceCodeReturnAddressQuery = { __typename?: 'Query', deviceCodeByCode: { __typename?: 'ManagementDeviceCode', id: string, returnAddress?: { __typename?: 'ManagementReturnCheck', kind: Types.ReturnAddressKind, value: string, verdict: Types.ReturnVerdict } | null } };

export type DeviceCodeReturnToQueryVariables = Types.Exact<{
  code: Types.Scalars['String']['input'];
}>;

export type DeviceCodeReturnToQuery = { __typename?: 'Query', deviceCodeByCode: { __typename?: 'ManagementDeviceCode', id: string, returnTo?: string | null } };

export const DeviceCodeByCodeDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"DeviceCodeByCode"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deviceCodeByCode"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"DeviceCode"}}]}}]}},...DeviceCodeFragmentDoc.definitions]} as unknown as DocumentNode;

/**
 * __useDeviceCodeByCodeQuery__
 *
 * To run a query within a React component, call `useDeviceCodeByCodeQuery` and pass it any options that fit your needs.
 * When your component renders, `useDeviceCodeByCodeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useDeviceCodeByCodeQuery({
 *   variables: {
 *      code: // value for 'code'
 *   },
 * });
 */
export function useDeviceCodeByCodeQuery(baseOptions: Apollo.QueryHookOptions<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables> & ({ variables: DeviceCodeByCodeQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables>(DeviceCodeByCodeDocument, options);
      }
export function useDeviceCodeByCodeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables>(DeviceCodeByCodeDocument, options);
        }
// @ts-ignore
export function useDeviceCodeByCodeSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables>): Apollo.UseSuspenseQueryResult<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables>;
export function useDeviceCodeByCodeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables>): Apollo.UseSuspenseQueryResult<DeviceCodeByCodeQuery | undefined, DeviceCodeByCodeQueryVariables>;
export function useDeviceCodeByCodeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables>(DeviceCodeByCodeDocument, options);
        }
export type DeviceCodeByCodeQueryHookResult = ReturnType<typeof useDeviceCodeByCodeQuery>;
export type DeviceCodeByCodeLazyQueryHookResult = ReturnType<typeof useDeviceCodeByCodeLazyQuery>;
export type DeviceCodeByCodeSuspenseQueryHookResult = ReturnType<typeof useDeviceCodeByCodeSuspenseQuery>;
export type DeviceCodeByCodeQueryResult = Apollo.QueryResult<DeviceCodeByCodeQuery, DeviceCodeByCodeQueryVariables>;
export const ValidateDeviceCodeDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"ValidateDeviceCode"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"deviceCode"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hub"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"validateDeviceCode"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"deviceCode"}}},{"kind":"Argument","name":{"kind":"Name","value":"hub"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hub"}}},{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"valid"}},{"kind":"Field","name":{"kind":"Name","value":"reason"}},{"kind":"Field","name":{"kind":"Name","value":"existingDevice"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"settings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"PotentialSettingBinding"}}]}},{"kind":"Field","name":{"kind":"Name","value":"mappings"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"key"}},{"kind":"Field","name":{"kind":"Name","value":"wantsVersion"}},{"kind":"Field","name":{"kind":"Name","value":"satisfied"}},{"kind":"Field","name":{"kind":"Name","value":"serviceInstance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"identifier"}},{"kind":"Field","name":{"kind":"Name","value":"release"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"version"}}]}}]}}]}}]}}]}},...PotentialSettingBindingFragmentDoc.definitions]} as unknown as DocumentNode;

/**
 * __useValidateDeviceCodeQuery__
 *
 * To run a query within a React component, call `useValidateDeviceCodeQuery` and pass it any options that fit your needs.
 * When your component renders, `useValidateDeviceCodeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useValidateDeviceCodeQuery({
 *   variables: {
 *      deviceCode: // value for 'deviceCode'
 *      hub: // value for 'hub'
 *      code: // value for 'code'
 *   },
 * });
 */
export function useValidateDeviceCodeQuery(baseOptions: Apollo.QueryHookOptions<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables> & ({ variables: ValidateDeviceCodeQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables>(ValidateDeviceCodeDocument, options);
      }
export function useValidateDeviceCodeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables>(ValidateDeviceCodeDocument, options);
        }
// @ts-ignore
export function useValidateDeviceCodeSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables>): Apollo.UseSuspenseQueryResult<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables>;
export function useValidateDeviceCodeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables>): Apollo.UseSuspenseQueryResult<ValidateDeviceCodeQuery | undefined, ValidateDeviceCodeQueryVariables>;
export function useValidateDeviceCodeSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables>(ValidateDeviceCodeDocument, options);
        }
export type ValidateDeviceCodeQueryHookResult = ReturnType<typeof useValidateDeviceCodeQuery>;
export type ValidateDeviceCodeLazyQueryHookResult = ReturnType<typeof useValidateDeviceCodeLazyQuery>;
export type ValidateDeviceCodeSuspenseQueryHookResult = ReturnType<typeof useValidateDeviceCodeSuspenseQuery>;
export type ValidateDeviceCodeQueryResult = Apollo.QueryResult<ValidateDeviceCodeQuery, ValidateDeviceCodeQueryVariables>;
export const DeviceCodeReturnAddressDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"DeviceCodeReturnAddress"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"organization"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deviceCodeByCode"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"returnAddress"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"organization"},"value":{"kind":"Variable","name":{"kind":"Name","value":"organization"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"verdict"}}]}}]}}]}}]} as unknown as DocumentNode;

/**
 * __useDeviceCodeReturnAddressQuery__
 *
 * To run a query within a React component, call `useDeviceCodeReturnAddressQuery` and pass it any options that fit your needs.
 * When your component renders, `useDeviceCodeReturnAddressQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useDeviceCodeReturnAddressQuery({
 *   variables: {
 *      code: // value for 'code'
 *      organization: // value for 'organization'
 *   },
 * });
 */
export function useDeviceCodeReturnAddressQuery(baseOptions: Apollo.QueryHookOptions<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables> & ({ variables: DeviceCodeReturnAddressQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables>(DeviceCodeReturnAddressDocument, options);
      }
export function useDeviceCodeReturnAddressLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables>(DeviceCodeReturnAddressDocument, options);
        }
// @ts-ignore
export function useDeviceCodeReturnAddressSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables>): Apollo.UseSuspenseQueryResult<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables>;
export function useDeviceCodeReturnAddressSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables>): Apollo.UseSuspenseQueryResult<DeviceCodeReturnAddressQuery | undefined, DeviceCodeReturnAddressQueryVariables>;
export function useDeviceCodeReturnAddressSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables>(DeviceCodeReturnAddressDocument, options);
        }
export type DeviceCodeReturnAddressQueryHookResult = ReturnType<typeof useDeviceCodeReturnAddressQuery>;
export type DeviceCodeReturnAddressLazyQueryHookResult = ReturnType<typeof useDeviceCodeReturnAddressLazyQuery>;
export type DeviceCodeReturnAddressSuspenseQueryHookResult = ReturnType<typeof useDeviceCodeReturnAddressSuspenseQuery>;
export type DeviceCodeReturnAddressQueryResult = Apollo.QueryResult<DeviceCodeReturnAddressQuery, DeviceCodeReturnAddressQueryVariables>;
export const DeviceCodeReturnToDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"DeviceCodeReturnTo"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deviceCodeByCode"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"deviceCode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"returnTo"}}]}}]}}]} as unknown as DocumentNode;

/**
 * __useDeviceCodeReturnToQuery__
 *
 * To run a query within a React component, call `useDeviceCodeReturnToQuery` and pass it any options that fit your needs.
 * When your component renders, `useDeviceCodeReturnToQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useDeviceCodeReturnToQuery({
 *   variables: {
 *      code: // value for 'code'
 *   },
 * });
 */
export function useDeviceCodeReturnToQuery(baseOptions: Apollo.QueryHookOptions<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables> & ({ variables: DeviceCodeReturnToQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables>(DeviceCodeReturnToDocument, options);
      }
export function useDeviceCodeReturnToLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables>(DeviceCodeReturnToDocument, options);
        }
// @ts-ignore
export function useDeviceCodeReturnToSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables>): Apollo.UseSuspenseQueryResult<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables>;
export function useDeviceCodeReturnToSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables>): Apollo.UseSuspenseQueryResult<DeviceCodeReturnToQuery | undefined, DeviceCodeReturnToQueryVariables>;
export function useDeviceCodeReturnToSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables>(DeviceCodeReturnToDocument, options);
        }
export type DeviceCodeReturnToQueryHookResult = ReturnType<typeof useDeviceCodeReturnToQuery>;
export type DeviceCodeReturnToLazyQueryHookResult = ReturnType<typeof useDeviceCodeReturnToLazyQuery>;
export type DeviceCodeReturnToSuspenseQueryHookResult = ReturnType<typeof useDeviceCodeReturnToSuspenseQuery>;
export type DeviceCodeReturnToQueryResult = Apollo.QueryResult<DeviceCodeReturnToQuery, DeviceCodeReturnToQueryVariables>;