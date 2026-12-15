import type * as Types from '../../api/types';
import type { DocumentNode } from 'graphql';
import { HubFragmentDoc } from '../fragments/hub.generated';
import { ListServiceInstanceFragmentDoc } from '../fragments/service_instance.generated';
import { ListClientFragmentDoc } from '../fragments/client.generated';
import { ManifestFragmentDoc } from '../fragments/manifest.generated';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type UpdateHubMutationVariables = Types.Exact<{
  input: Types.UpdateHubInput;
}>;

export type UpdateHubMutation = { __typename?: 'Mutation', updateHub: { __typename?: 'ManagementHub', id: string, name: string, online: boolean, lastHealthy?: boolean | null, lastSeenAt?: any | null, version: string, meshConnected?: boolean | null, meshHost: string, reachable: boolean, lastVerifiedAt?: any | null, hiddenFrom: Array<{ __typename?: 'ManagementMembership', id: string, isScoped: boolean, roles: Array<{ __typename?: 'ManagementRole', id: string, identifier: string }>, user: { __typename?: 'ManagementUser', id: string, username: string, profile: { __typename?: 'ManagementProfile', avatar?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null } } }>, publicAliases: Array<{ __typename?: 'ManagementInstanceAlias', id: string, host?: string | null, port?: number | null, path?: string | null, probeStatus?: string | null, probedAt?: any | null, probeHttpStatus?: number | null, probeLatencyMs?: number | null, lastVerifiedAt?: any | null, instance: { __typename?: 'ManagementServiceInstance', id: string, release: { __typename?: 'ManagementServiceRelease', id: string, service: { __typename?: 'ManagementService', id: string, identifier: any } } } }>, healthSnapshots: Array<{ __typename?: 'ManagementHubHealthSnapshot', id: string, healthy: boolean, createdAt: any, instances: Array<{ __typename?: 'ManagementInstanceHealth', identifier: string, healthy: boolean, reason?: string | null }> }>, organization: { __typename?: 'ManagementOrganization', id: string, name?: string | null }, instances: Array<{ __typename?: 'ManagementServiceInstance', id: string, identifier: string, allowedUsers: Array<{ __typename?: 'ManagementUser', id: string }>, release: { __typename?: 'ManagementServiceRelease', id: string, version: string, service: { __typename?: 'ManagementService', id: string, identifier: any, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null } }, organization: { __typename?: 'ManagementOrganization', id: string } }>, clients: Array<{ __typename?: 'ManagementClient', id: string, name: string, kind: Types.ClientKind, lastReportedAt?: any | null, organization?: { __typename?: 'ManagementOrganization', id: string } | null, user?: { __typename?: 'ManagementUser', id: string, username: string } | null, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null, device?: { __typename?: 'ManagementDevice', id: string, name?: string | null } | null, release?: { __typename?: 'ManagementRelease', version: any, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null, app: { __typename?: 'ManagementApp', id: string, identifier: any, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null } } | null, manifest?: { __typename?: 'ManagementStagingManifest', identifier: string, version: string, requirements: Array<{ __typename?: 'ManagementStagingRequirement', key: string, description?: string | null }> } | null }> } };

export type DeleteHubMutationVariables = Types.Exact<{
  input: Types.DeleteHubInput;
}>;

export type DeleteHubMutation = { __typename?: 'Mutation', deleteHub: string };

export type ProbeHubMutationVariables = Types.Exact<{
  input: Types.ProbeHubInput;
}>;

export type ProbeHubMutation = { __typename?: 'Mutation', probeHub: { __typename?: 'ManagementHub', id: string, name: string, online: boolean, lastHealthy?: boolean | null, lastSeenAt?: any | null, version: string, meshConnected?: boolean | null, meshHost: string, reachable: boolean, lastVerifiedAt?: any | null, hiddenFrom: Array<{ __typename?: 'ManagementMembership', id: string, isScoped: boolean, roles: Array<{ __typename?: 'ManagementRole', id: string, identifier: string }>, user: { __typename?: 'ManagementUser', id: string, username: string, profile: { __typename?: 'ManagementProfile', avatar?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null } } }>, publicAliases: Array<{ __typename?: 'ManagementInstanceAlias', id: string, host?: string | null, port?: number | null, path?: string | null, probeStatus?: string | null, probedAt?: any | null, probeHttpStatus?: number | null, probeLatencyMs?: number | null, lastVerifiedAt?: any | null, instance: { __typename?: 'ManagementServiceInstance', id: string, release: { __typename?: 'ManagementServiceRelease', id: string, service: { __typename?: 'ManagementService', id: string, identifier: any } } } }>, healthSnapshots: Array<{ __typename?: 'ManagementHubHealthSnapshot', id: string, healthy: boolean, createdAt: any, instances: Array<{ __typename?: 'ManagementInstanceHealth', identifier: string, healthy: boolean, reason?: string | null }> }>, organization: { __typename?: 'ManagementOrganization', id: string, name?: string | null }, instances: Array<{ __typename?: 'ManagementServiceInstance', id: string, identifier: string, allowedUsers: Array<{ __typename?: 'ManagementUser', id: string }>, release: { __typename?: 'ManagementServiceRelease', id: string, version: string, service: { __typename?: 'ManagementService', id: string, identifier: any, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null } }, organization: { __typename?: 'ManagementOrganization', id: string } }>, clients: Array<{ __typename?: 'ManagementClient', id: string, name: string, kind: Types.ClientKind, lastReportedAt?: any | null, organization?: { __typename?: 'ManagementOrganization', id: string } | null, user?: { __typename?: 'ManagementUser', id: string, username: string } | null, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null, device?: { __typename?: 'ManagementDevice', id: string, name?: string | null } | null, release?: { __typename?: 'ManagementRelease', version: any, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null, app: { __typename?: 'ManagementApp', id: string, identifier: any, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null } } | null, manifest?: { __typename?: 'ManagementStagingManifest', identifier: string, version: string, requirements: Array<{ __typename?: 'ManagementStagingRequirement', key: string, description?: string | null }> } | null }> } };

export type SetHubHiddenFromMutationVariables = Types.Exact<{
  input: Types.SetHubHiddenFromInput;
}>;

export type SetHubHiddenFromMutation = { __typename?: 'Mutation', setHubHiddenFrom: { __typename?: 'ManagementHub', id: string, name: string, online: boolean, lastHealthy?: boolean | null, lastSeenAt?: any | null, version: string, meshConnected?: boolean | null, meshHost: string, reachable: boolean, lastVerifiedAt?: any | null, hiddenFrom: Array<{ __typename?: 'ManagementMembership', id: string, isScoped: boolean, roles: Array<{ __typename?: 'ManagementRole', id: string, identifier: string }>, user: { __typename?: 'ManagementUser', id: string, username: string, profile: { __typename?: 'ManagementProfile', avatar?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null } } }>, publicAliases: Array<{ __typename?: 'ManagementInstanceAlias', id: string, host?: string | null, port?: number | null, path?: string | null, probeStatus?: string | null, probedAt?: any | null, probeHttpStatus?: number | null, probeLatencyMs?: number | null, lastVerifiedAt?: any | null, instance: { __typename?: 'ManagementServiceInstance', id: string, release: { __typename?: 'ManagementServiceRelease', id: string, service: { __typename?: 'ManagementService', id: string, identifier: any } } } }>, healthSnapshots: Array<{ __typename?: 'ManagementHubHealthSnapshot', id: string, healthy: boolean, createdAt: any, instances: Array<{ __typename?: 'ManagementInstanceHealth', identifier: string, healthy: boolean, reason?: string | null }> }>, organization: { __typename?: 'ManagementOrganization', id: string, name?: string | null }, instances: Array<{ __typename?: 'ManagementServiceInstance', id: string, identifier: string, allowedUsers: Array<{ __typename?: 'ManagementUser', id: string }>, release: { __typename?: 'ManagementServiceRelease', id: string, version: string, service: { __typename?: 'ManagementService', id: string, identifier: any, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null } }, organization: { __typename?: 'ManagementOrganization', id: string } }>, clients: Array<{ __typename?: 'ManagementClient', id: string, name: string, kind: Types.ClientKind, lastReportedAt?: any | null, organization?: { __typename?: 'ManagementOrganization', id: string } | null, user?: { __typename?: 'ManagementUser', id: string, username: string } | null, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null, device?: { __typename?: 'ManagementDevice', id: string, name?: string | null } | null, release?: { __typename?: 'ManagementRelease', version: any, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null, app: { __typename?: 'ManagementApp', id: string, identifier: any, logo?: { __typename?: 'ManagementMediaStore', presignedUrl: string } | null } } | null, manifest?: { __typename?: 'ManagementStagingManifest', identifier: string, version: string, requirements: Array<{ __typename?: 'ManagementStagingRequirement', key: string, description?: string | null }> } | null }> } };

export const UpdateHubDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateHub"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdateHubInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateHub"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"Hub"}}]}}]}},...HubFragmentDoc.definitions,...ListServiceInstanceFragmentDoc.definitions,...ListClientFragmentDoc.definitions,...ManifestFragmentDoc.definitions]} as unknown as DocumentNode;
export type UpdateHubMutationFn = Apollo.MutationFunction<UpdateHubMutation, UpdateHubMutationVariables>;

/**
 * __useUpdateHubMutation__
 *
 * To run a mutation, you first call `useUpdateHubMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateHubMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateHubMutation, { data, loading, error }] = useUpdateHubMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateHubMutation(baseOptions?: Apollo.MutationHookOptions<UpdateHubMutation, UpdateHubMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdateHubMutation, UpdateHubMutationVariables>(UpdateHubDocument, options);
      }
export type UpdateHubMutationHookResult = ReturnType<typeof useUpdateHubMutation>;
export type UpdateHubMutationResult = Apollo.MutationResult<UpdateHubMutation>;
export type UpdateHubMutationOptions = Apollo.BaseMutationOptions<UpdateHubMutation, UpdateHubMutationVariables>;
export const DeleteHubDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteHub"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DeleteHubInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteHub"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}]}]}}]} as unknown as DocumentNode;
export type DeleteHubMutationFn = Apollo.MutationFunction<DeleteHubMutation, DeleteHubMutationVariables>;

/**
 * __useDeleteHubMutation__
 *
 * To run a mutation, you first call `useDeleteHubMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteHubMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteHubMutation, { data, loading, error }] = useDeleteHubMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useDeleteHubMutation(baseOptions?: Apollo.MutationHookOptions<DeleteHubMutation, DeleteHubMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteHubMutation, DeleteHubMutationVariables>(DeleteHubDocument, options);
      }
export type DeleteHubMutationHookResult = ReturnType<typeof useDeleteHubMutation>;
export type DeleteHubMutationResult = Apollo.MutationResult<DeleteHubMutation>;
export type DeleteHubMutationOptions = Apollo.BaseMutationOptions<DeleteHubMutation, DeleteHubMutationVariables>;
export const ProbeHubDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ProbeHub"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ProbeHubInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"probeHub"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"Hub"}}]}}]}},...HubFragmentDoc.definitions,...ListServiceInstanceFragmentDoc.definitions,...ListClientFragmentDoc.definitions,...ManifestFragmentDoc.definitions]} as unknown as DocumentNode;
export type ProbeHubMutationFn = Apollo.MutationFunction<ProbeHubMutation, ProbeHubMutationVariables>;

/**
 * __useProbeHubMutation__
 *
 * To run a mutation, you first call `useProbeHubMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useProbeHubMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [probeHubMutation, { data, loading, error }] = useProbeHubMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useProbeHubMutation(baseOptions?: Apollo.MutationHookOptions<ProbeHubMutation, ProbeHubMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ProbeHubMutation, ProbeHubMutationVariables>(ProbeHubDocument, options);
      }
export type ProbeHubMutationHookResult = ReturnType<typeof useProbeHubMutation>;
export type ProbeHubMutationResult = Apollo.MutationResult<ProbeHubMutation>;
export type ProbeHubMutationOptions = Apollo.BaseMutationOptions<ProbeHubMutation, ProbeHubMutationVariables>;
export const SetHubHiddenFromDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetHubHiddenFrom"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SetHubHiddenFromInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setHubHiddenFrom"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"Hub"}}]}}]}},...HubFragmentDoc.definitions,...ListServiceInstanceFragmentDoc.definitions,...ListClientFragmentDoc.definitions,...ManifestFragmentDoc.definitions]} as unknown as DocumentNode;
export type SetHubHiddenFromMutationFn = Apollo.MutationFunction<SetHubHiddenFromMutation, SetHubHiddenFromMutationVariables>;

/**
 * __useSetHubHiddenFromMutation__
 *
 * To run a mutation, you first call `useSetHubHiddenFromMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetHubHiddenFromMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setHubHiddenFromMutation, { data, loading, error }] = useSetHubHiddenFromMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useSetHubHiddenFromMutation(baseOptions?: Apollo.MutationHookOptions<SetHubHiddenFromMutation, SetHubHiddenFromMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetHubHiddenFromMutation, SetHubHiddenFromMutationVariables>(SetHubHiddenFromDocument, options);
      }
export type SetHubHiddenFromMutationHookResult = ReturnType<typeof useSetHubHiddenFromMutation>;
export type SetHubHiddenFromMutationResult = Apollo.MutationResult<SetHubHiddenFromMutation>;
export type SetHubHiddenFromMutationOptions = Apollo.BaseMutationOptions<SetHubHiddenFromMutation, SetHubHiddenFromMutationVariables>;