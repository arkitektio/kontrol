import type * as Types from '../../api/types';
import type { DocumentNode } from 'graphql';
import { SettingValueFragmentDoc } from '../fragments/setting.generated';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type CreateSettingValueMutationVariables = Types.Exact<{
  input: Types.CreateSettingValueInput;
}>;

export type CreateSettingValueMutation = { __typename?: 'Mutation', createSettingValue: { __typename?: 'ManagementSettingValue', id: string, name: string, kind?: string | null, secret: boolean, last4: string, value?: string | null, createdAt: any, rotatedAt: any, organization: { __typename?: 'ManagementOrganization', id: string }, owner?: { __typename?: 'ManagementUser', id: string, username: string } | null, allowedUsers: Array<{ __typename?: 'ManagementUser', id: string, username: string }>, allowedRoles: Array<{ __typename?: 'ManagementRole', id: string, identifier: string }>, deniedUsers: Array<{ __typename?: 'ManagementUser', id: string, username: string }> } };

export type UpdateSettingValueMutationVariables = Types.Exact<{
  input: Types.UpdateSettingValueInput;
}>;

export type UpdateSettingValueMutation = { __typename?: 'Mutation', updateSettingValue: { __typename?: 'ManagementSettingValue', id: string, name: string, kind?: string | null, secret: boolean, last4: string, value?: string | null, createdAt: any, rotatedAt: any, organization: { __typename?: 'ManagementOrganization', id: string }, owner?: { __typename?: 'ManagementUser', id: string, username: string } | null, allowedUsers: Array<{ __typename?: 'ManagementUser', id: string, username: string }>, allowedRoles: Array<{ __typename?: 'ManagementRole', id: string, identifier: string }>, deniedUsers: Array<{ __typename?: 'ManagementUser', id: string, username: string }> } };

export type DeleteSettingValueMutationVariables = Types.Exact<{
  input: Types.DeleteSettingValueInput;
}>;

export type DeleteSettingValueMutation = { __typename?: 'Mutation', deleteSettingValue: string };

export type SetSettingValueAccessMutationVariables = Types.Exact<{
  input: Types.SetSettingValueAccessInput;
}>;

export type SetSettingValueAccessMutation = { __typename?: 'Mutation', setSettingValueAccess: { __typename?: 'ManagementSettingValue', id: string, name: string, kind?: string | null, secret: boolean, last4: string, value?: string | null, createdAt: any, rotatedAt: any, organization: { __typename?: 'ManagementOrganization', id: string }, owner?: { __typename?: 'ManagementUser', id: string, username: string } | null, allowedUsers: Array<{ __typename?: 'ManagementUser', id: string, username: string }>, allowedRoles: Array<{ __typename?: 'ManagementRole', id: string, identifier: string }>, deniedUsers: Array<{ __typename?: 'ManagementUser', id: string, username: string }> } };

export const CreateSettingValueDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateSettingValue"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateSettingValueInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createSettingValue"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SettingValue"}}]}}]}},...SettingValueFragmentDoc.definitions]} as unknown as DocumentNode;
export type CreateSettingValueMutationFn = Apollo.MutationFunction<CreateSettingValueMutation, CreateSettingValueMutationVariables>;

/**
 * __useCreateSettingValueMutation__
 *
 * To run a mutation, you first call `useCreateSettingValueMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSettingValueMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSettingValueMutation, { data, loading, error }] = useCreateSettingValueMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateSettingValueMutation(baseOptions?: Apollo.MutationHookOptions<CreateSettingValueMutation, CreateSettingValueMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateSettingValueMutation, CreateSettingValueMutationVariables>(CreateSettingValueDocument, options);
      }
export type CreateSettingValueMutationHookResult = ReturnType<typeof useCreateSettingValueMutation>;
export type CreateSettingValueMutationResult = Apollo.MutationResult<CreateSettingValueMutation>;
export type CreateSettingValueMutationOptions = Apollo.BaseMutationOptions<CreateSettingValueMutation, CreateSettingValueMutationVariables>;
export const UpdateSettingValueDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateSettingValue"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdateSettingValueInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateSettingValue"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SettingValue"}}]}}]}},...SettingValueFragmentDoc.definitions]} as unknown as DocumentNode;
export type UpdateSettingValueMutationFn = Apollo.MutationFunction<UpdateSettingValueMutation, UpdateSettingValueMutationVariables>;

/**
 * __useUpdateSettingValueMutation__
 *
 * To run a mutation, you first call `useUpdateSettingValueMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSettingValueMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSettingValueMutation, { data, loading, error }] = useUpdateSettingValueMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useUpdateSettingValueMutation(baseOptions?: Apollo.MutationHookOptions<UpdateSettingValueMutation, UpdateSettingValueMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<UpdateSettingValueMutation, UpdateSettingValueMutationVariables>(UpdateSettingValueDocument, options);
      }
export type UpdateSettingValueMutationHookResult = ReturnType<typeof useUpdateSettingValueMutation>;
export type UpdateSettingValueMutationResult = Apollo.MutationResult<UpdateSettingValueMutation>;
export type UpdateSettingValueMutationOptions = Apollo.BaseMutationOptions<UpdateSettingValueMutation, UpdateSettingValueMutationVariables>;
export const DeleteSettingValueDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteSettingValue"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"DeleteSettingValueInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteSettingValue"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}]}]}}]} as unknown as DocumentNode;
export type DeleteSettingValueMutationFn = Apollo.MutationFunction<DeleteSettingValueMutation, DeleteSettingValueMutationVariables>;

/**
 * __useDeleteSettingValueMutation__
 *
 * To run a mutation, you first call `useDeleteSettingValueMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteSettingValueMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteSettingValueMutation, { data, loading, error }] = useDeleteSettingValueMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useDeleteSettingValueMutation(baseOptions?: Apollo.MutationHookOptions<DeleteSettingValueMutation, DeleteSettingValueMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DeleteSettingValueMutation, DeleteSettingValueMutationVariables>(DeleteSettingValueDocument, options);
      }
export type DeleteSettingValueMutationHookResult = ReturnType<typeof useDeleteSettingValueMutation>;
export type DeleteSettingValueMutationResult = Apollo.MutationResult<DeleteSettingValueMutation>;
export type DeleteSettingValueMutationOptions = Apollo.BaseMutationOptions<DeleteSettingValueMutation, DeleteSettingValueMutationVariables>;
export const SetSettingValueAccessDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetSettingValueAccess"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"input"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SetSettingValueAccessInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setSettingValueAccess"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"input"},"value":{"kind":"Variable","name":{"kind":"Name","value":"input"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SettingValue"}}]}}]}},...SettingValueFragmentDoc.definitions]} as unknown as DocumentNode;
export type SetSettingValueAccessMutationFn = Apollo.MutationFunction<SetSettingValueAccessMutation, SetSettingValueAccessMutationVariables>;

/**
 * __useSetSettingValueAccessMutation__
 *
 * To run a mutation, you first call `useSetSettingValueAccessMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetSettingValueAccessMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setSettingValueAccessMutation, { data, loading, error }] = useSetSettingValueAccessMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useSetSettingValueAccessMutation(baseOptions?: Apollo.MutationHookOptions<SetSettingValueAccessMutation, SetSettingValueAccessMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<SetSettingValueAccessMutation, SetSettingValueAccessMutationVariables>(SetSettingValueAccessDocument, options);
      }
export type SetSettingValueAccessMutationHookResult = ReturnType<typeof useSetSettingValueAccessMutation>;
export type SetSettingValueAccessMutationResult = Apollo.MutationResult<SetSettingValueAccessMutation>;
export type SetSettingValueAccessMutationOptions = Apollo.BaseMutationOptions<SetSettingValueAccessMutation, SetSettingValueAccessMutationVariables>;