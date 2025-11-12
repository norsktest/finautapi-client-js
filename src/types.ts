/**
 * TypeScript type definitions for FinAut API
 */

/**
 * Client configuration options
 */
export interface FinAutClientConfig {
  clientId: string;
  clientSecret: string;
  host?: string;
  timeout?: number;
  verifySsl?: boolean;
  debug?: boolean;
  tokenUrl?: string;
  apiUrl?: string;
}

/**
 * OAuth2 token response
 */
export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

/**
 * Paginated API response
 */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/**
 * Employment information for work_for field
 */
export interface WorkForData {
  department: string;
  company: string;
  franchise?: string;
}

/**
 * User object
 */
export interface User {
  id: string;
  persnr: string;
  first_name: string;
  last_name: string;
  email: string;
  employee_alias?: string;
  region?: string;
  landline?: string;
  cell_phone?: string;
  newsalert?: boolean;
  userroles?: string[];
  work_for?: WorkForData;
  encoded_userid?: string;
  userstatus_set?: UserStatus[];
  latest_status?: { [key: string]: UserStatus };
}

/**
 * User data for create/update operations
 */
export interface UserCreateData {
  persnr: string;
  first_name: string;
  last_name: string;
  email: string;
  employee_alias?: string;
  region?: string;
  landline?: string;
  cell_phone?: string;
  newsalert?: boolean;
  userroles: string[];
  work_for: WorkForData;
}

/**
 * Company object
 */
export interface Company {
  id: string;
  name: string;
  departments?: string[];
}

/**
 * Department object
 */
export interface Department {
  id: string;
  name: string;
  company?: string;
  franchises?: string[];
}

/**
 * Franchise object
 */
export interface Franchise {
  id: string;
  name: string;
  department?: string;
}

/**
 * Employment record
 */
export interface Employment {
  id: string;
  department: string;
  company: string;
  franchise?: string;
}

/**
 * User role
 */
export interface UserRole {
  id: string;
  name: string;
  ordning: string;
  usertype: string;
  employee: boolean;
  manager: boolean;
}

/**
 * User status
 */
export interface UserStatus {
  id: number;
  user: string;
  appname: string;
  status: 'hvilende' | 'utmeldt';
  reason: string;
  status_set_at: string;
  status_set_by: string;
  previous?: string;
  status_date: string;
  tstamp: string;
}

/**
 * User status creation data
 */
export interface UserStatusCreateData {
  user: string;
  appname: string;
  status: 'hvilende' | 'utmeldt';
  reason: string;
  status_set_by: string;
  status_date?: string;
  comment?: string;
}

/**
 * Assessment/Exam module
 */
export interface Module {
  id: number;
  name: string;
  code: string;
  customer?: string;
}

/**
 * Assessment/Exam
 */
export interface Assessment {
  id: number;
  name: string;
  description?: string;
  monitored: boolean;
  modules?: Module[];
  owner_id?: string;
  course?: number;
}

/**
 * Topic result (part of exam result)
 */
export interface TopicResult {
  id: number;
  topic: string;
  score: number;
  total_score: number;
  percentage: number;
}

/**
 * Exam/test result
 */
export interface Result {
  id: number;
  user: string;
  employee_alias?: string;
  assessment: Assessment;
  datetime_finished: string;
  passing_grade: boolean;
  attempt_number: number;
  percentage_score: number;
  score?: number;
  total_score?: number;
  topicresult_set?: TopicResult[];
}

/**
 * Competency goal
 */
export interface Goal {
  id: number;
  code: string;
  name: string;
  deadline?: string;
  reward_type: number;
  value: number;
  active: boolean;
  competency_claim?: string;
  type?: string;
  mandatory: boolean;
  allow_manual_entry: boolean;
}

/**
 * Reward type
 */
export interface RewardType {
  id: number;
  name: string;
  type: string;
}

/**
 * Competency result (course completion)
 */
export interface CompetencyResult {
  id: number;
  user: string;
  goal: number;
  finished: string;
  courseinfo: string;
  content_responsible: string;
  reward_type: number;
  value: number;
  external_system?: string;
  external_id?: string;
}

/**
 * Competency result creation data
 */
export interface CompetencyResultCreateData {
  user: string;
  goal: number;
  finished: string;
  courseinfo: string;
  content_responsible: string;
  value: number;
  external_system?: string;
  external_id?: string;
  reward_type: number;
}

/**
 * Authorization scheme (Ordning)
 */
export interface Ordning {
  id: number;
  name: string;
  full_name: string;
  short_name: string;
  abbrev: string;
}

/**
 * List query parameters
 */
export interface ListParams {
  page?: number;
  limit?: number;
  offset?: number;
}

/**
 * User list query parameters
 */
export interface UserListParams extends ListParams {
  persnr?: string;
  encoded_userid?: string;
  employee_alias?: string;
}

/**
 * User status list query parameters
 */
export interface UserStatusListParams extends ListParams {
  persnr?: string;
  from_date?: string;
}

/**
 * Results list query parameters
 */
export interface ResultsListParams extends ListParams {
  persnr?: string;
  from_date?: string;
}

/**
 * Latest user status query parameters
 */
export interface LatestUserStatusParams {
  persnr: string;
  appname: string;
}

/**
 * Active roles query parameters
 */
export interface ActiveRolesParams {
  persnr?: string;
  userid?: string;
}
