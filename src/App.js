import './App.css';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { store } from './store/Store';
import { Provider } from 'react-redux';
import { SnackbarAlertProvider } from './actions/SnackbarAlert';
import { ProgressProvider } from './actions/ProgressAlert';
import { ScanProvider } from './actions/ScanAlert';
import { getUserInfo } from './service/Service';
import Login from './components/login/Login';
import Main from './components/main/Main';
import DashboardMain from './components/dashboard/DashboardMain';
import SGWManage from './components/sgw/SGWManage';
import SGWSetting from './components/sgw/sgwSetting/SGWSetting';
import SGWSearch from './components/sgw/sgwSearch/SGWSearch';
import VRControl from './components/vn/vn/VRControl';
import SNWControl from './components/vn/snw/SNWControl';
import TunnelManage from './components/vn/tunnel/TunnelManage';
import PGWControl from './components/pgw/PGWControl';
import PGWFirmware from './components/pgw/firmware/PGWFirmware';
import PolicyGManage from './components/policy/policyg/PolicyGManage';
import PolicyManage from './components/policy/policy/PolicyManage';
import UserManage from './components/accounts/users/UserManage';
import AdminManage from './components/accounts/admin/AdminManage';
import LogManage from './components/log/LogManage';
import UserLogManage from './components/log/UserLogManage';
import SvcPoliLogManage from './components/log/SvcPoliLogManage';
import AdminHisManage from './components/log/AdminHisManage';
import SecurityModeConfig from './components/settting/security/SecurityModeConfig';
import SystemSettingControl from './components/settting/systemconfig/SystemSettingControl';
import BackupManage from './components/settting/backup/BackupManage';
import TopologyManage from './components/topology/test/TopologyManage';
import PGWMonitor from './components/pgw/pgw/monitor/PGWMonitor';
import PGWSetting from './components/pgw/pgwSetting/PGWSetting';
import IotDvcScan from './components/gaetong/iotscan/IotDvcScan';
import IotMacFilter from './components/pgw/mac_filter/IotMacFilter';
import PGWIotBsmManage from './components/pgw/bsm/PGWIotBsmManage';
import ImportManager from './components/gaetong/import/ImportManager';
import NetworkManage from './components/settting/network/NetworkManage';
import AutoConfigManage from './components/gaetong/autoConfig/AutoConfigManage';
import ReportManage from './components/report/ReportManage';
import SetupManager from './components/gaetong/setup/SetupManager';
import SitemapManager from './components/help/SitemapManager';


// 사용자 정보 가져오기
function App() {
    const userInfo = getUserInfo();

    return (
        <Provider store={store}>
            <SnackbarAlertProvider> {/* SnackbarAlertProvider로 전체 애플리케이션 감싸기 */}
                <ProgressProvider>
                    <ScanProvider>
                        <Router>
                            <Routes>
                                {/* 로그인 페이지 */}
                                <Route path="/login" element={<Login />} />
                                <Route
                                    path="/"
                                    element={userInfo ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
                                />
                                    {/* 메인 레이아웃 페이지 */}
                                    <Route path="/" element={<Main />}>
                                    {/* 메인 콘텐츠 */}
                                    <Route path="dashboard" element={<DashboardMain />} />
                                    {/* SGW 관리 페이지 */}
                                    <Route path="sgw/manage" element={<SGWManage />} />
                                    <Route path="sgw/setting" element={<SGWSetting />} />
                                    <Route path="sgw/lookup" element={<SGWSearch />} />
                                    {/* VR 관리 페이지 */}
                                    <Route path="virtual_network/vn" element={<VRControl />} />
                                    {/* SNW 관리 페이지 */}
                                    <Route path="virtual_network/snw" element={<SNWControl />} />
                                    {/* 터널 관리 페이지 */}
                                    <Route path="virtual_network/tunnel" element={<TunnelManage />} />
                                    {/* PGW 관리 페이지 */}
                                    <Route path="pgw/list" element={<PGWControl />} />
                                    <Route path="pgw/firmware" element={<PGWFirmware />} />
                                    <Route path="pgw/monitor" element={<PGWMonitor />} />
                                    <Route path="pgw/setting" element={<PGWSetting />} />
                                    <Route path="pgw/bsm" element={<PGWIotBsmManage />} />
                                    <Route path="pgw/mac_filter" element={<IotMacFilter />} />
                                    {/* Policy Group 관리 페이지 */}
                                    <Route path="policy/groups" element={<PolicyGManage />} />
                                    {/* Policy 관리 페이지 */}
                                    <Route path="policy/items" element={<PolicyManage />} />
                                    {/* 사용자 관리 페이지 */}
                                    <Route path="accounts/users" element={<UserManage />} />
                                    <Route path="accounts/admin" element={<AdminManage />} />
                                    {/* 로그 관리 페이지 */}
                                    <Route path="history/log" element={<LogManage />} />
                                    {/* 사용자 로그 관리 페이지 */}
                                    <Route path="history/user" element={<UserLogManage />} />
                                    <Route path="history/svcpolicy" element={<SvcPoliLogManage />} />
                                    <Route path="history/admin" element={<AdminHisManage />} />
                                    {/* 시스템 설정 페이지 */}
                                    <Route path="settings/security" element={<SecurityModeConfig />} />
                                    <Route path="settings/system" element={<SystemSettingControl />} />
                                    <Route path="settings/backup" element={<BackupManage />} />
                                    <Route path="settings/network" element={<NetworkManage />} />
                                    {/* 개동 페이지 */}
                                    <Route path="gaetong/iot_scan" element={<IotDvcScan />} />
                                    <Route path="gaetong/import(bulk)" element={<ImportManager />} />
                                    <Route path="gaetong/Setup(bulk)" element={<SetupManager />} />
                                    <Route path="gaetong/auto_configuration" element={<AutoConfigManage />} />
                                    {/* 리포트 페이지 */}
                                    <Route path="report" element={<ReportManage />} />
                                    {/* 토폴로지 페이지 */}
                                    <Route path="topology/test" element={<TopologyManage />} />
                                    {/* 사이트맵 페이지 */}
                                    <Route path="help/sitemap" element={<SitemapManager />} />
                                </Route>
                            </Routes>
                        </Router>
                    </ScanProvider>
                </ProgressProvider>
            </SnackbarAlertProvider>
        </Provider>
    );
}

export default App;
