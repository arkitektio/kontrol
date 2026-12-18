import type * as Types from '../../api/types';
import type { DocumentNode } from 'graphql';
import { SettingValueFragmentDoc } from '../fragments/setting.generated';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;
export type SettingValuesQueryVariables = Types.Exact<{ [key: string]: never; }>;

export type SettingValuesQuery = { __typename?: 'Query', settingValues: Array<{ __typename?: 'ManagementSettingValue', id: string, name: string, kind?: string | null, secret: boolean, last4: string, value?: string | null, createdAt: any, rotatedAt: any, organization: { __typename?: 'ManagementOrganization', id: string }, owner?: { __typename?: 'ManagementUser', id: string, username: string } | null, allowedUsers: Array<{ __typename?: 'ManagementUser', id: string, username: string }>, allowedRoles: Array<{ __typename?: 'ManagementRole', id: string, identifier: string }>, deniedUsers: Array<{ __typename?: 'ManagementUser', id: string, username: string }> }> };

export const SettingValuesDocument = {"kind":"Document", "definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"SettingValues"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"settingValues"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"SettingValue"}}]}}]}},...SettingValueFragmentDoc.definitions]} as unknown as DocumentNode;

/**
 * __useSettingValuesQuery__
 *
 * To run a query within a React component, call `useSettingValuesQuery` and pass it any options that fit your needs.
 * When your component renders, `useSettingValuesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSettingValuesQuery({
 *   variables: {
 *   },
 * });
 */
export function useSettingValuesQuery(baseOptions?: Apollo.QueryHookOptions<SettingValuesQuery, SettingValuesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<SettingValuesQuery, SettingValuesQueryVariables>(SettingValuesDocument, options);
      }
export function useSettingValuesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<SettingValuesQuery, SettingValuesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<SettingValuesQuery, SettingValuesQueryVariables>(SettingValuesDocument, options);
        }
// @ts-ignore
export function useSettingValuesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<SettingValuesQuery, SettingValuesQueryVariables>): Apollo.UseSuspenseQueryResult<SettingValuesQuery, SettingValuesQueryVariables>;
export function useSettingValuesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<SettingValuesQuery, SettingValuesQueryVariables>): Apollo.UseSuspenseQueryResult<SettingValuesQuery | undefined, SettingValuesQueryVariables>;
export function useSettingValuesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<SettingValuesQuery, SettingValuesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<SettingValuesQuery, SettingValuesQueryVariables>(SettingValuesDocument, options);
        }
export type SettingValuesQueryHookResult = ReturnType<typeof useSettingValuesQuery>;
export type SettingValuesLazyQueryHookResult = ReturnType<typeof useSettingValuesLazyQuery>;
export type SettingValuesSuspenseQueryHookResult = ReturnType<typeof useSettingValuesSuspenseQuery>;
export type SettingValuesQueryResult = Apollo.QueryResult<SettingValuesQuery, SettingValuesQueryVariables>;