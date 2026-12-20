import type * as Types from '../../api/types';
import type { DocumentNode } from 'graphql';
import { ReturnAddressFragmentDoc } from '../fragments/return_address.generated';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type RequestReturnAddressMutationVariables = Types.Exact<{
  input: Types.RequestReturnAddressInput;
}>;

export type RequestReturnAddressMutation = { __typename?: 'Mutation', requestReturnAddress: { __typename?: 'ManagementReturnAddress', id: string, kind: Types.ReturnAddressKind, value: string, appIdentifier: string, status: Types.ReturnAddressState, note: string, createdAt: any, decidedAt?: any | null, requestedBy?: { __typename?: 'ManagementUser', id: string, username: string } | null, decidedBy?: { __typename?: 'ManagementUser', id: string, username: string } | null } };

export type AddReturnAddressMutationVariables = Types.Exact<{
  input: Types.AddReturnAddressInput;
}>;

export type AddReturnAddressMutation = { __typename?: 'Mutation', addReturnAddress: { __typename?: 'ManagementReturnAddress', id: string, kind: Types.ReturnAddressKind, value: string, appIdentifier: string, status: Types.ReturnAddressState, note: string, createdAt: any, decidedAt?: any | null, requestedBy?: { __typename?: 'ManagementUser', id: string, username: string } | null, decidedBy?: { __typename?: 'ManagementUser', id: string, username: string } | null } };

export type DecideReturnAddressMutationVariables = Types.Exact<{
  input: Types.DecideReturnAddressInput;
}>;

export type DecideReturnAddressMutation = { __typename?: 'Mutation', decideReturnAddress: { __typename?: 'ManagementReturnAddress', id: string, kind: Types.ReturnAddressKind, value: string, appIdentifier: string, status: Types.ReturnAddressState, note: string, createdAt: any, decidedAt?: any | null, requestedBy?: { __typename?: 'ManagementUser', id: string, username: string } | null, decidedBy?: { __typename?: 'ManagementUser', id: string, username: string } | null } };

export type DeleteReturnAddressMutationVariables = Types.Exact<{
  input: Types.DeleteReturnAddressInput;
}>;

export type DeleteReturnAddressMutation = { __typename?: 'Mutation', deleteReturnAddress: string };

export type SetOrganizationLockedDownMutationVariables = Types.Exact<{
  input: Types.SetOrganizationLockedDownInput;
}>;

export type SetOrganizationLockedDownMutation = { __typename?: 'Mutation', setOrganizationLockedDown: { __typename?: 'ManagementOrganization', id: string, lockedDown: boolean } };

export const RequestReturnAddressDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RequestReturnAddress"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"RequestReturnAddressInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"requestReturnAddress"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ReturnAddress"}}]}}]}},...ReturnAddressFragmentDoc.definitions]} as unknown as DocumentNode;
export type RequestReturnAddressMutationFn = Apollo.MutationFunction<RequestReturnAddressMutation, RequestReturnAddressMutationVariables>;

/**
 * __useRequestReturnAddressMutation__
 *
 * To run a mutation, you first call `useRequestReturnAddressMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRequestReturnAddressMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [requestReturnAddressMutation, { data, loading, error }] = useRequestReturnAddressMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useRequestReturnAddressMutation(baseOptions?: Apollo.MutationHookOptions<RequestReturnAddressMutation, RequestReturnAddressMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<RequestReturnAddressMutation, RequestReturnAddressMutationVariables>(RequestReturnAddressDocument, options);
      }
export type RequestReturnAddressMutationHookResult = ReturnType<typeof useRequestReturnAddressMutation>;
export type RequestReturnAddressMutationResult = Apollo.MutationResult<RequestReturnAddressMutation>;
export type RequestReturnAddressMutationOptions = Apollo.BaseMutationOptions<RequestReturnAddressMutation, RequestReturnAddressMutationVariables>;
export const AddReturnAddressDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AddReturnAddress"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AddReturnAddressInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addReturnAddress"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ReturnAddress"}}]}}]}},...ReturnAddressFragmentDoc.definitions]} as unknown as DocumentNode;
export type AddReturnAddressMutationFn = Apollo.MutationFunction<AddReturnAddressMutation, AddReturnAddressMutationVariables>;

/**
 * __useAddReturnAddressMutation__
 *
 * To run a mutation, you first call `useAddReturnAddressMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddReturnAddressMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addReturnAddressMutation, { data, loading, error }] = useAddReturnAddressMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useAddReturnAddressMutation(baseOptions?: Apollo.MutationHookOptions<AddReturnAddressMutation, AddReturnAddressMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<AddReturnAddressMutation, AddReturnAddressMutationVariables>(AddReturnAddressDocument, options);
      }
export type AddReturnAddressMutationHookResult = ReturnType<typeof useAddReturnAddressMutation>;
export type AddReturnAddressMutationResult = Apollo.MutationResult<AddReturnAddressMutation>;
export type AddReturnAddressMutationOptions = Apollo.BaseMutationOptions<AddReturnAddressMutation, AddReturnAddressMutationVariables>;
export const DecideReturnAddressDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DecideReturnAddress"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DecideReturnAddressInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"decideReturnAddress"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ReturnAddress"}}]}}]}},...ReturnAddressFragmentDoc.definitions]} as unknown as DocumentNode;
export type DecideReturnAddressMutationFn = Apollo.MutationFunction<DecideReturnAddressMutation, DecideReturnAddressMutationVariables>;

/**
 * __useDecideReturnAddressMutation__
 *
 * To run a mutation, you first call `useDecideReturnAddressMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDecideReturnAddressMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [decideReturnAddressMutation, { data, loading, error }] = useDecideReturnAddressMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useDecideReturnAddressMutation(baseOptions?: Apollo.MutationHookOptions<DecideReturnAddressMutation, DecideReturnAddressMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DecideReturnAddressMutation, DecideReturnAddressMutationVariables>(DecideReturnAddressDocument, options);
      }
export type DecideReturnAddressMutationHookResult = ReturnType<typeof useDecideReturnAddressMutation>;
export type DecideReturnAddressMutationResult = Apollo.MutationResult<DecideReturnAddressMutation>;
export type DecideReturnAddressMutationOptions = Apollo.BaseMutationOptions<DecideReturnAddressMutation, DecideReturnAddressMutationVariables>;
export const DeleteReturnAddressDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteReturnAddress"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DeleteReturnAddressInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteReturnAddress"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}]}]}}]} as unknown as DocumentNode;
export type DeleteReturnAddressMutationFn = Apollo.MutationFunction<DeleteReturnAddressMutation, DeleteReturnAddressMutationVariables>;

/**
 * __useDeleteReturnAddressMutation__
 *
 * To run a mutation, you first call `useDeleteReturnAddressMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteReturnAddressMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteReturnAddressMutation, { data, loading, error }] = useDeleteReturnAddressMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useDeleteReturnAddressMutation(baseOptions?: Apollo.MutationHookOptions<DeleteReturnAddressMutation, DeleteReturnAddressMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteReturnAddressMutation, DeleteReturnAddressMutationVariables>(DeleteReturnAddressDocument, options);
      }
export type DeleteReturnAddressMutationHookResult = ReturnType<typeof useDeleteReturnAddressMutation>;
export type DeleteReturnAddressMutationResult = Apollo.MutationResult<DeleteReturnAddressMutation>;
export type DeleteReturnAddressMutationOptions = Apollo.BaseMutationOptions<DeleteReturnAddressMutation, DeleteReturnAddressMutationVariables>;
export const SetOrganizationLockedDownDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetOrganizationLockedDown"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SetOrganizationLockedDownInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setOrganizationLockedDown"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"lockedDown"}}]}}]}}]} as unknown as DocumentNode;
export type SetOrganizationLockedDownMutationFn = Apollo.MutationFunction<SetOrganizationLockedDownMutation, SetOrganizationLockedDownMutationVariables>;

/**
 * __useSetOrganizationLockedDownMutation__
 *
 * To run a mutation, you first call `useSetOrganizationLockedDownMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetOrganizationLockedDownMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setOrganizationLockedDownMutation, { data, loading, error }] = useSetOrganizationLockedDownMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useSetOrganizationLockedDownMutation(baseOptions?: Apollo.MutationHookOptions<SetOrganizationLockedDownMutation, SetOrganizationLockedDownMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetOrganizationLockedDownMutation, SetOrganizationLockedDownMutationVariables>(SetOrganizationLockedDownDocument, options);
      }
export type SetOrganizationLockedDownMutationHookResult = ReturnType<typeof useSetOrganizationLockedDownMutation>;
export type SetOrganizationLockedDownMutationResult = Apollo.MutationResult<SetOrganizationLockedDownMutation>;
export type SetOrganizationLockedDownMutationOptions = Apollo.BaseMutationOptions<SetOrganizationLockedDownMutation, SetOrganizationLockedDownMutationVariables>;