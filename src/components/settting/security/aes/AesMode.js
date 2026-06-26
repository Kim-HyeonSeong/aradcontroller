import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, IconButton, Input, InputAdornment, InputLabel, MenuItem, Paper, Select, styled, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, Toolbar, Tooltip, Typography } from '@mui/material';
import PropTypes from 'prop-types';
import { visuallyHidden } from '@mui/utils';
import SearchIcon from '@mui/icons-material/Search';
import WarningIcon from '@mui/icons-material/Warning';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import PlaylistRemoveIcon from '@mui/icons-material/PlaylistRemove';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import React, { useEffect, useMemo, useState } from 'react';
import EditAesProfile from './EditAesProfile';
import BulkCmdList from '../../../bulk_cmd/BulkCmdList';
import { applyCmd } from '../../../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../../../cards/SesstionError';
import * as CstDef from '../../../../commons/CstDef';
import * as CvtAesPolicyCmd from '../../../bulk_cmd/convert/ipsec/ConvertAesPolicyCmd.js';
import * as CvtAesProfileCmd from '../../../bulk_cmd/convert/ipsec/ConvertAesProfileCmd.js';


function descendingComparator(a, b, orderBy) {
    if (b[orderBy] < a[orderBy]) {
      return -1;
    }
    if (b[orderBy] > a[orderBy]) {
      return 1;
    }
    return 0;
}
  
function getComparator(order, orderBy) {
    return orderBy
      ? order === 'desc'
        ? (a, b) => descendingComparator(a, b, orderBy)
        : (a, b) => -descendingComparator(a, b, orderBy)
      : (a, b) => 0; // orderBy가 빈 문자열이면 정렬하지 않음
}

function stableSort(array, comparator, orderBy) {
    if (!Array.isArray(array)) {
        console.error('Provided data is not an array:', array);
        return [];
    }

    if (!orderBy) {
        return array; // orderBy가 설정되지 않았거나 빈 문자열인 경우, 원본 배열 반환
    }

    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
        const order = comparator(a[0], b[0]);
        if (order !== 0) return order;
        return a[1] - b[1];
    });

    return stabilizedThis.map((el) => el[0]);
}
    

const useOption = [
    { label: '전체 적용(모든 터널 암호화)', value: 1 },
    { label: '부분 적용', value: 2 },
];

const vrColumns = [
    {
        id: 'id',
        label: 'VN ID',
        numeric: false,
        disablePadding: true,
    },
    {
        id: 'name',
        label: 'VN Name',
        numeric: false,
        disablePadding: true,
    },
];

const vrListColumns = [
    {
        id: 'name',
        label: '이름',
        numeric: false,
        disablePadding: true,
    },
]

const aesColumns = [
    // {
    //   id: 'id',
    //   label: 'ID',
    //   numeric: false,
    //   disablePadding: true,
    // },
    {
      id: 'name',
      label: 'Name',
      numeric: false,
      disablePadding: true,
    },
    {
      id: 'encrypt_str',
      label: '암호화',
      numeric: false,
      disablePadding: true,
    },
    // {
    //   id: 'vr_list',
    //   label: '가상 네트워크(VN) 목록',
    //   numeric: false,
    //   disablePadding: true,
    // },
]

function EnhancedTableHeadProfile(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell 
                    padding="checkbox"
                >
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                        sx={{
                            '&.Mui-checked': {
                                color: '#171C61', // 원하는 색상
                            },
                            '&.MuiCheckbox-indeterminate': {
                                color: '#171C61', // indeterminate 상태의 색상
                            }
                        }}
                    />
                </TableCell>
                {aesColumns.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding:'0px 10px',
                            fontSize: '13px', fontWeight: 'bold', whiteSpace:'nowrap', 
                        }}
                    >
                        <TableSortLabel
                            active={orderBy === headCell.id}
                            direction={orderBy === headCell.id && order !== 'none' ? order : 'asc'}
                            onClick={createSortHandler(headCell.id)}
                        >
                            {headCell.label}
                            {orderBy === headCell.id ? (
                                <Box component="span" sx={visuallyHidden}>
                                    {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                                </Box>
                            ) : null}
                        </TableSortLabel>
                    </TableCell>
                ))}
            </TableRow>
        </TableHead>
    );
}

EnhancedTableHeadProfile.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbar(props) {
    const { numSelected } = props;
  
    return (
        <CustomToolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
        {numSelected > 0 ? (
            <Typography
                sx={{ 
                    flex: '1 1 100%',
                    padding: '0px', margin: '0px',
                    fontSize: '13px',
                }}
                color="inherit"
                variant="subtitle1"
                component="div"
            >
                {numSelected} records selected.
            </Typography>
        ) : (
            <Typography
                sx={{ 
                    flex: '1 1 100%',
                    padding: '0px', margin: '0px',
                    fontSize: '13px',
                }}
                variant="h6"
                id="tableTitle"
                component="div"
            >
          </Typography>
        )}
        </CustomToolbar>
    );
}
  
EnhancedTableToolbar.propTypes = {
    numSelected: PropTypes.number.isRequired,
};

function EnhancedTableHeadVRList(props) {
    const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } =
      props;
    const createSortHandler = (property) => (event) => {
      onRequestSort(event, property);
    };
  
    return (
        <TableHead>
            <TableRow>
                <TableCell 
                    padding="checkbox"
                    sx={{
                        width: '30px',
                        padding: '0px 8px !important', backgroundColor: '#F5F5F5',
                    }}
                >
                    <Checkbox
                        color="primary"
                        indeterminate={numSelected > 0 && numSelected < rowCount}
                        checked={rowCount > 0 && numSelected === rowCount}
                        onChange={onSelectAllClick}
                        inputProps={{
                            'aria-label': 'select all desserts',
                        }}
                        sx={{
                            '&.Mui-checked': {
                                color: '#171C61', // 원하는 색상
                            },
                            '&.MuiCheckbox-indeterminate': {
                                color: '#171C61', // indeterminate 상태의 색상
                            }
                        }}
                    />
                </TableCell>
                {vrListColumns.map((headCell) => (
                    <TableCell
                        key={headCell.id}
                        align={headCell.numeric ? 'right' : 'left'}
                        padding={headCell.disablePadding ? 'none' : 'normal'}
                        sortDirection={orderBy === headCell.id ? order : false}
                        sx={{
                            padding:'0px 5px',
                            fontSize: '13px', fontWeight: 'bold', whiteSpace:'nowrap', backgroundColor: '#F5F5F5'
                        }}
                    >
                        <TableSortLabel
                            active={orderBy === headCell.id}
                            direction={orderBy === headCell.id && order !== 'none' ? order : 'asc'}
                            onClick={createSortHandler(headCell.id)}
                        >
                            {headCell.label}
                            {orderBy === headCell.id ? (
                                <Box component="span" sx={visuallyHidden}>
                                    {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                                </Box>
                            ) : null}
                        </TableSortLabel>
                    </TableCell>
                ))}
            </TableRow>
        </TableHead>
    );
}

EnhancedTableHeadVRList.propTypes = {
    numSelected: PropTypes.number.isRequired,
    onRequestSort: PropTypes.func.isRequired,
    onSelectAllClick: PropTypes.func.isRequired,
    order: PropTypes.oneOf(['none', 'asc', 'desc']).isRequired,
    orderBy: PropTypes.string.isRequired,
    rowCount: PropTypes.number.isRequired,
};

function EnhancedTableToolbarVRList(props) {
    const { numSelected } = props;
  
    return (
        <CustomToolbar
            sx={{
                width: 'auto', // 툴바 너비 100%
                minHeight: '0px !important', // min-height를 30px로 설정
                padding: '0px', // 패딩을 최소화
                alignItems: 'center', // 내부 요소를 중앙 정렬
            }}
        >
        {numSelected > 0 ? (
            <Typography
                sx={{ 
                    flex: '1 1 100%',
                    padding: '0px', margin: '0px',
                    fontSize: '13px',
                }}
                color="inherit"
                variant="subtitle1"
                component="div"
            >
                {numSelected} records selected.
            </Typography>
        ) : (
            <Typography
                sx={{ 
                    flex: '1 1 100%',
                    padding: '0px', margin: '0px',
                    fontSize: '13px',
                }}
                variant="h6"
                id="tableTitle"
                component="div"
            >
          </Typography>
        )}
        </CustomToolbar>
    );
}
  
EnhancedTableToolbarVRList.propTypes = {
    numSelected: PropTypes.number.isRequired,
};


const CustomToolbar = styled(Toolbar)({
    width: '30%',
    height: '30px',
    minHeight: '30px',
    '@media (min-width: 600px)': {
        minHeight: '30px',
    }
});

const CustomTextField = styled(TextField)({
    '& .MuiFilledInput-root': {
        '&:before': {
            borderBottom: 'none',
        },
    },
});

const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} classes={{ popper: className }} PopperProps={{
        modifiers: [
            {
                name: 'offset',
                options: {
                    offset: [50, -10], // [수평, 수직] offset 조정 (수직으로 10px 위로 이동)
                },
            },
        ],
    }} />
  ))({
    [`& .MuiTooltip-tooltip`]: {
      backgroundColor: 'rgba(63, 81, 181, 1)', // #3F51B5 with 90% opacity
    },
});

const AesMode = () => {
    const [profileOption, setProfileOption] = useState([]);
    const [selectedProfileID, setSelectedProfileID] = useState(null);
    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue, setDebouncedSearchValue] = useState(''); // 디바운스된 검색 필드 값
    const [vrData, setVrData] = useState([]);
    const [policyInfo, setPolicyInfo] = useState({
        encryption_scope: 1,        // 적용 범위 (Number)
        org_encryption_scope: 1,    // 원본 적용 범위 (Number)
        profile_id: null,           // 프로필 ID (Number 또는 null)
        org_profile_id: null,       // 원본 프로필 ID (Number 또는 null)
    });
    const [newFlag, setNewFlag] = useState(false);
    const [profileData, setProfileData] = useState([]);
    const [selectedProfile, setSelectedProfile] = useState([]);
    const [editProfileData, setEditProfileData] = useState(null);
    const [orderProfile, setOrderProfile] = useState('none');
    const [orderByProfile, setOrderByProfile] = useState('');
    const [pageProfile, setPageProfile] = useState(0);
    const [rowsPerPageProfile, setRowsPerPageProfile] = useState(20);
    const [modalProfileOpen, setModalProfileOpen] = useState(false);
    const [profileName, setProfileName] = useState('');
    const [encryptStr, setEncryptStr] = useState(2);
    const [profileVRList, setProfileVRList] = useState([]);
    const [modalVRListOpen, setModalVRListOpen] = useState(false);

    const [searchValueVR, setSearchValueVR] = useState('');
    const [debouncedSearchValueVR, setDebouncedSearchValueVR] = useState(''); // 디바운스된 검색 필드 값
    const [selectedVRList, setSelectedVRList] = useState([]);
    const [orderVRList, setOrderVRList] = useState('none');
    const [orderByVRList, setOrderByVRList] = useState('');
    const [pageVRList, setPageVRList] = useState(0);
    const [rowsPerPageVRList, setRowsPerPageVRList] = useState(20);

    const [searchValueProVR, setSearchValueProVR] = useState('');
    const [debouncedSearchValueProVR, setDebouncedSearchValueProVR] = useState(''); // 디바운스된 검색 필드 값
    const [pageProVRList, setPageProVRList] = useState(0);
    const [rowsPerPageProVRList, setRowsPerPageProVRList] = useState(20);

    const [modalBulkCmd, setModalBulkCmd] = useState(false);
    const [cmdData, setCmdData] = useState([]); // 명령어 데이터를 저장할 상태 추가

    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const isSelectedProfile = (row) => selectedProfile.findIndex(selectedRow => selectedRow.id === row.id) !== -1;
    const isSelectedVRList = (row) => selectedVRList.findIndex(selectedRow => selectedRow.id === row.id) !== -1;

    const handleChangePageProfile = (event, newPage) => {
        setPageProfile(newPage);
    };

    const handleChangeRowsPerPageProfile = (event) => {
        setRowsPerPageProfile(parseInt(event.target.value, 10));
        setPageProfile(0);
    };

    const handleSearchChange = (event) => {
        setSearchValue(event.target.value);
    };

    const handleSelectAllClickProfile = (event) => {
        if (event.target.checked) {
          const newSelected = visibleRowsProfile.map((n) => n);
          setSelectedProfile(newSelected);
          return;
        }
        setSelectedProfile([]);
    };

    const handleRequestSortProfile = (event, property) => {
        const isAsc = orderByProfile === property && orderProfile === 'asc';
        const isDesc = orderByProfile === property && orderProfile === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';

        setOrderProfile(newOrder);
        setOrderByProfile(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleCheckboxClickProfile = (event, row) => {
        const selectedIndex = selectedProfile.findIndex(selectedRow => selectedRow.id === row.id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selectedProfile, row);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selectedProfile.slice(1));
        } else if (selectedIndex === selectedProfile.length - 1) {
            newSelected = newSelected.concat(selectedProfile.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedProfile.slice(0, selectedIndex),
                selectedProfile.slice(selectedIndex + 1),
            );
        }
        setSelectedProfile(newSelected);
    }

    const handleChangePageProVRList = (event, newPage) => {
        setPageProVRList(newPage);
    };

    const handleChangeRowsPerPageProVRList = (event) => {
        setRowsPerPageProVRList(parseInt(event.target.value, 10));
        setPageProVRList(0);
    }

    const handleSelectAllClickVRList = (event) => {
        if (event.target.checked) {
          const newSelected = visibleRowsVRList.map((n) => n);
          setSelectedVRList(newSelected);
          return;
        }
        setSelectedVRList([]);
    };

    const handleRequestSortVRList = (event, property) => {
        const isAsc = orderByVRList === property && orderVRList === 'asc';
        const isDesc = orderByVRList === property && orderVRList === 'desc';
        const newOrder = isAsc ? 'desc' : isDesc ? 'none' : 'asc';

        setOrderVRList(newOrder);
        setOrderByVRList(newOrder === 'none' ? '' : property); // 'none'일 때는 orderBy를 비움
    };

    const handleCheckboxClickVRList = (event, row) => {
        const selectedIndex = selectedVRList.findIndex(selectedRow => selectedRow.id === row.id);
        let newSelected = [];
    
        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selectedVRList, row);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selectedVRList.slice(1));
        } else if (selectedIndex === selectedVRList.length - 1) {
            newSelected = newSelected.concat(selectedVRList.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedVRList.slice(0, selectedIndex),
                selectedVRList.slice(selectedIndex + 1),
            );
        }
        setSelectedVRList(newSelected);
    }

    const visibleRowsProfile = useMemo(() => {
        if (debouncedSearchValue.trim()) {
            const result = profileData.filter(row => {
                return (
                    row.name.toLowerCase().includes(debouncedSearchValue.toLowerCase()) ||
                    row.encrypt_str.toLowerCase().includes(debouncedSearchValue.toLowerCase())
                );
            });
    
            //setFilteredRows(result);

            return rowsPerPageProfile === -1
                ? result
                : stableSort(result, getComparator(orderProfile, orderByProfile), orderByProfile)
                    .slice(pageProfile * rowsPerPageProfile, (pageProfile + 1) * rowsPerPageProfile);
        } else {
            // debouncedSearchValue가 비어있을 경우에도 기본적으로 전체 rows를 반환
            return rowsPerPageProfile === -1
                ? profileData
                : stableSort(profileData, getComparator(orderProfile, orderByProfile), orderByProfile)
                    .slice(pageProfile * rowsPerPageProfile, (pageProfile + 1) * rowsPerPageProfile);
        }
    }, [profileData, orderProfile, orderByProfile, pageProfile, rowsPerPageProfile, debouncedSearchValue]);

    const filteredProVRList = useMemo(() => {
        let result = profileVRList;

        if (debouncedSearchValueProVR.trim()) {
            let pattern = debouncedSearchValueProVR
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')
                .replace(/##/g, '.{2}')
                .replace(/#(?!#)/g, '.');

            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = profileVRList.filter(row => {
                return regexArr.some(regex =>
                    (row.name && row.name.toLowerCase().match(regex))
                );
            });
        }

        return result;
    }, [profileVRList, debouncedSearchValueProVR]);

    const visibleRowsProVRList = useMemo(() => {
        return filteredProVRList
                .slice(pageProVRList * rowsPerPageProVRList, (pageProVRList + 1) * rowsPerPageProVRList);
    }, [filteredProVRList, pageProVRList, rowsPerPageProVRList]);

    const filteredVRList = useMemo(() => {
        let result = vrData;

        if (debouncedSearchValueVR.trim()) {
            let pattern = debouncedSearchValueVR
                .replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')
                .replace(/##/g, '.{2}')
                .replace(/#(?!#)/g, '.');

            let patterns = pattern.split(',').map(p => p.trim()).filter(p => p);
            let regexArr = patterns.map(p => new RegExp(p, 'i'));

            result = vrData.filter(row => {
                return regexArr.some(regex =>
                    (row.name && row.name.toLowerCase().match(regex))
                );
            });
        }

        return result;
    }, [vrData, debouncedSearchValueVR]);

    const visibleRowsVRList = useMemo(() => {
        return rowsPerPageVRList === -1
            ? filteredVRList
            : stableSort(filteredVRList, getComparator(orderVRList, orderByVRList), orderByVRList)
                .slice(pageVRList * rowsPerPageVRList, (pageVRList + 1) * rowsPerPageVRList);
    }, [filteredVRList, orderVRList, orderByVRList, pageVRList, rowsPerPageVRList]);

    const handleScopeChange = (event) => {
        const value = event.target.value;
        setPolicyInfo(prev => ({
            ...prev,
            encryption_scope: value
        }));
        // 추가 로직 필요시 여기에 작성
    };

    const handleProfileChange = (event) => {
        const profileID = event.target.value;
        setPolicyInfo(prev => ({
            ...prev,
            profile_id: profileID
        }));
    };

    const getPolicy = async () => {
        let cmd = CvtAesPolicyCmd.getAesPolicyShowAllToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg)
            setErrorModal(true);
            return;
        }
        updateShowPolicy(ret.data);
    }

    const updateShowPolicy = (data) => {
        if (data === null) {
            setPolicyInfo({
                encryption_scope: 1,
                org_encryption_scope: 1,
                profile_id: null,
                org_profile_id: null,
            });
            return;
        }

        setPolicyInfo({
            encryption_scope: data.encryption_scope,
            org_encryption_scope: data.encryption_scope,
            profile_id: (data.profile_id === null || data.profile_id === 0) ? null : data.profile_id,
            org_profile_id: (data.profile_id === null || data.profile_id === 0) ? null : data.profile_id,
        });
    }

    const getAllProfile = async () => {
        let cmd = CvtAesProfileCmd.getAesProfileShowAllToBulkCmd();
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            console.error(ret);
            return;
        }
        updateShowOption(ret.data);
        updateShowProfile(ret.data);
    }

    const updateShowOption = (data) => {
        if (data === null) {
            return;
        }
        let profileOption = [];
        for (let item of data) {
            let profile = {
                label: item.profile.name,
                value: item.profile.id,
            };
            profileOption.push(profile);
        }
        setProfileOption(profileOption);
    }

    const updateShowProfile = (data) => {
        if (data === null) {
            return;
        }
        console.log(data);
        let dummyData = [];
        for (let row of data) {
            let temp = {};
            temp.id = row.profile.id;
            temp.name = row.profile.name;
            temp.vr_encrypt_mode = row.profile.vr_encrypt_mode;
            temp.encrypt_str = encryptFlagToStr(row.profile.vr_encrypt_mode);
            temp.vr_list = [];
            if (row.mapped_vr) {
                temp.vr_list = row.mapped_vr;
            }
            dummyData.push(temp);

            if (selectedProfileID === temp.id) {
                setVrData(temp.vr_list);
            }
        }
        setProfileData(dummyData);
        console.log(dummyData);
    }

    const encryptFlagToStr = (val) => {
        if (val === 1) {
            return '사용';
        } else {
            return '사용안함';
        }
    }

    const setPolicy = () => {
        let sendData = buildPolicyData();

        let cmdList = [];
        let cmd = CvtAesPolicyCmd.getAesPolicyModifyToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const buildPolicyData = () => {
        let sendData = {};

        let profile_id;
        if (policyInfo.profile_id) {
            profile_id = policyInfo.profile_id;
        } else {
            profile_id = 0;
        }
        sendData = {
            encryption_scope: Number(policyInfo.encryption_scope),
            profile_id: Number(profile_id),
        };

        return sendData;
    }

    const newProfile = () => {
        setNewFlag(true);
        setSelectedProfileID(null);
        setModalProfileOpen(true);
        setSelectedProfile([]);
        setEditProfileData(null);
    }

    const editProfile = (row) => {
        setNewFlag(false);
        setSelectedProfileID(row.id);
        setEditProfileData(row);
        setModalProfileOpen(true);
    }

    const delProfiles = async () => {
        console.log(selectedProfile);

        if (checkProfileUse()) {
            setErrorMessage('삭제하려는 Profile이 정책에서 사용중입니다.');
            setErrorModal(true);
            return;
        }

        let cmdList = [];
        for (let profile of selectedProfile) {
            if (selectedProfileID === profile.id) {
                setSelectedProfileID(null);
                setVrData([]);
            }

            let cmd = CvtAesProfileCmd.getAesProfileDeleteToBulkCmd(profile);
            cmdList.push(cmd);
        }

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const checkProfileUse = () => {
        for (let profile of selectedProfile) {
            if (policyInfo.profile_id === profile.id) {
                return true;
            }
        }

        return false;
    }

    const handleClose = () => {
        if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
        }

        setModalProfileOpen(false);
        setSelectedProfile([]);
        setEditProfileData(null);
        setProfileName('');
        setEncryptStr(2);
        setProfileVRList([]);
        setVrData([]);
    }

    const handleAddProfileList = () => {
        let sendData = buildSendData();

        if (newFlag) {
            sendPostProfile(sendData);
        } else {
            sendPutProfile(sendData);
        }

        // 함수 실행 후 포커스 제거
        if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
        }
    };

    const buildSendData = () => {
        let mapped_vr = [];
        let sendData = {};
        if (vrData.length) {
            for (let vr of vrData) {
                mapped_vr.push({
                    id: Number(vr.id),
                });
            }
        }
        sendData = {
            profile: {
                id: editProfileData?.id,
                name: profileName,
                vr_encrypt_mode: encryptStr,
            },
            mapped_vr: mapped_vr,
        };

        return sendData;
    }

    const sendPostProfile = async (sendData) => {
        let cmdList = [];
        let cmd = CvtAesProfileCmd.getAesProfileCreateToBulkCmd(sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }

    const sendPutProfile = async (sendData) => {
        let cmdList = [];
        let cmd = CvtAesProfileCmd.getAesProfileModifyToBulkCmd(selectedProfile[0]?.id, sendData);
        cmdList.push(cmd);

        setCmdData(cmdList);
        setModalBulkCmd(true);
    }
    
    const handleChange = (event, id) => {
        const { value } = event.target;
        
        if (id === 'profile_name') {
            setProfileName(value);
        }
    }

    const handleSearchChangeVR = (event) => {
        setSearchValueVR(event.target.value);
    }

    const handleSearchChangeProVR = (event) => {
        setSearchValueProVR(event.target.value);
    }

    const handleCloseVRList = () => {
        setModalVRListOpen(false);
    }

    const handleButtonAddVR = () => {
        setModalVRListOpen(true);
    }

    const handleConfirmVRList = (currentVr, selectedVRList) => {
        const merged = [...currentVr, ...selectedVRList];
        const uniqueVrData = merged.filter(
            (item, idx, arr) => arr.findIndex(v => v.id === item.id) === idx
        );
        setVrData(uniqueVrData);
    };


    const handleButtonDelVR = () => {
        // 선택된 항목을 제외한 새로운 배열 생성
        const newVrData = vrData.filter(
            vr => !selectedVRList.some(selected => selected.id === vr.id)
        );
        setVrData(newVrData);
        setSelectedVRList([]);
    };

    const enableButton = () => {
        if (
            policyInfo.encryption_scope !== 1 &&
            policyInfo.encryption_scope !== 2
        ) {
            return false;
        }
        if (
            policyInfo.encryption_scope === 2 &&
            (policyInfo.profile_id === null || policyInfo.profile_id === '')
        ) {
            return false;
        }
        if (
            policyInfo.encryption_scope === policyInfo.org_encryption_scope &&
            policyInfo.profile_id === policyInfo.org_profile_id
        ) {
            return false;
        }
        return true;
    };

    const setProfile = (row) => {
        setSelectedProfileID(row.id);
        setProfileVRList(row.vr_list || []);
    }

    const cmdListClose = () => {
        setModalBulkCmd(false);
        setModalProfileOpen(false);
        setCmdData([]);
        getPolicy();
        getAllProfile();
        clearData();
    }

    const clearData = () => {
        setNewFlag(false);
        setSelectedProfileID(null);
        setSelectedProfile([]);
        setEditProfileData(null);
        setProfileName('');
        setEncryptStr(2);
        setProfileVRList([]);
        setVrData([]);
        setSelectedVRList([]);
        setSearchValue('');
        setDebouncedSearchValue('');
        setSearchValueVR('');
        setDebouncedSearchValueVR('');
        setOrderProfile('none');
        setOrderByProfile('');
        setPageProfile(0);
        setRowsPerPageProfile(20);
        setOrderVRList('none');
        setOrderByVRList('');
        setPageVRList(0);
        setRowsPerPageVRList(20);
        setSearchValueProVR('');
        setDebouncedSearchValueProVR('');
        setPageProVRList(0);
        setRowsPerPageProVRList(20);
    }

    useEffect(() => {
        getPolicy();
        getAllProfile();
    }, []);

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchValue(searchValue);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchValue]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchValueProVR(searchValueProVR);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchValueProVR]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        // 디바운스를 위한 타이머 설정
        const timerId = setTimeout(() => {
            setDebouncedSearchValueVR(searchValueVR);
        }, 500); // 1초 딜레이
        
        // 클린업 함수에서 타이머를 제거
        return () => {
            clearTimeout(timerId);
        };
    }, [searchValueVR]); // searchValue가 변경될 때마다 호출

    useEffect(() => {
        if (modalProfileOpen && !newFlag) {
            setProfileName(editProfileData?.name || '');
            setEncryptStr(editProfileData?.vr_encrypt_mode || 2);
            setVrData(editProfileData?.vr_list || []);
        }
    }, [modalProfileOpen, newFlag, editProfileData]);

    return (
        <div style={{ padding: '16px', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box' }}>
            <div style={{ 
                fontWeight: 700, 
                color: '#41A5F5', 
                fontSize: '1.5rem' 
            }}>
                AES(fftun) Policy
            </div>
            <Box display="flex" alignItems="center">
                <Box sx={{ maxWidth: 80, fontSize:'14px', marginRight:'40px' }}>적용 범위</Box>
                <FormControl variant="standard" sx={{ maxWidth: 300, width:300, marginRight:'20px'}}>
                    <Select
                        labelId="encryption-scope-label"
                        value={policyInfo.encryption_scope}
                        onChange={handleScopeChange}
                        sx={{ fontSize: '14px' }}
                    >
                        {useOption.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                                {option.label}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>{
                    policyInfo.encryption_scope === 2 && (
                        <Box display="flex" alignItems="center">
                            <Box sx={{ maxWidth: 80, fontSize:'14px', marginLeft:'40px', marginRight:'20px' }}>Profile</Box>
                            <FormControl variant="standard" sx={{ maxWidth: 300, width:300, marginRight:'20px'}}>
                                <Select
                                    labelId="encryption-scope-label"
                                    value={
                                        profileOption.some(option => option.value === policyInfo.profile_id)
                                            ? policyInfo.profile_id
                                            : ''
                                    }
                                    onChange={handleProfileChange}
                                    sx={{ fontSize: '14px' }}
                                >
                                    {profileOption.map((option) => (
                                        <MenuItem key={option.value} value={option.value} sx={{ fontSize: '14px' }}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Box>
                    )
                }
                <Button 
                    variant="contained" 
                    sx={{margin:'0px 5px', background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'},
                        padding:'4px 10px', fontSize:'13px', whiteSpace:'nowrap'
                    }}
                    onClick={setPolicy}
                    disabled={!enableButton()} // enableButton()이 false면 비활성화
                >
                    적용
                </Button>
            </Box>
            <Divider sx={{ my: 2 }} />
            <div style={{ 
                fontWeight: 700, 
                color: '#41A5F5', 
                fontSize: '1.5rem' 
            }}>
                AES(fftun) Profile
            </div>
            <div style={{ display: 'flex', alignItems: 'stretch', flex: 1, minHeight: 0 }}>
                <Box sx={{width:'50%', display: 'flex', flexDirection: 'column', minHeight: 0}}>
                    <div style={{height:'40px', padding:'6px 16px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                        <div style={{
                            fontWeight: 700,
                            color: '#41A5F5',
                            fontSize: '1.5rem'
                        }}>
                            Profile 목록
                        </div>
                        <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                            <InputLabel
                                htmlFor="searchValue"
                                shrink={searchValue !== ''}
                                sx={{
                                    fontSize: '14px',
                                    transform: searchValue !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                    '&.Mui-focused': {
                                        transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                    },
                                }}
                            >
                                Search
                            </InputLabel>
                            <Input
                                autoComplete='off'
                                id="searchValue"
                                value={searchValue || ''}
                                onChange={handleSearchChange}
                                endAdornment={
                                    <InputAdornment position="end">
                                        <IconButton>
                                            <SearchIcon sx={{padding:'0px', color:'#000000'}}/>
                                        </IconButton>
                                    </InputAdornment>
                                }
                                sx={{
                                    height: '29px',
                                    fontSize: '14px',
                                    '&.MuiInput-root': {
                                        marginTop: '0px',
                                    },
                                    '&.MuiInputBase-root': {
                                        marginTop: '0px',
                                    }
                                }}
                            />
                        </FormControl>
                    </div>
                    <TableContainer 
                        sx={{
                            flex: 1, minHeight: 0, // 남은 공간 채움
                            overflowY: 'auto', // 세로 스크롤 활성화
                            overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                        }}
                    >
                        <Table
                            stickyHeader aria-label="sticky table"
                            size={'small'}
                        >
                            <EnhancedTableHeadProfile
                                numSelected={selectedProfile.length}
                                order={orderProfile}
                                orderBy={orderByProfile}
                                onSelectAllClick={handleSelectAllClickProfile}
                                onRequestSort={handleRequestSortProfile}
                                rowCount={visibleRowsProfile.length}
                            />
                            <TableBody>
                                {visibleRowsProfile?.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} style={{ textAlign: 'left' }}>
                                            <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    visibleRowsProfile?.map((row, index) => {
                                        const isItemSelected = isSelectedProfile(row);
                                        const isRowSelected = (row) => selectedProfileID === row.id;
                                        const labelId = `enhanced-table-checkbox-${index}`;

                                        return (
                                            <TableRow
                                                hover
                                                onClick={() => setProfile(row)}
                                                role="checkbox"
                                                aria-checked={isItemSelected}
                                                tabIndex={-1}
                                                key={row.id}
                                                selected={isItemSelected}
                                                onDoubleClick={() => editProfile(row)}
                                                sx={{ cursor: 'pointer', 
                                                '& .MuiTableCell-root': { // TableRow 내의 모든 TableCell에 적용
                                                '& > *': { borderBottom: 'unset' },
                                                    fontSize: '13px', // 폰트 사이즈 조정  
                                                    },
                                                }}
                                            >
                                                <TableCell padding="checkbox"
                                                    sx={{
                                                        height:'25px', 
                                                    }}
                                                >
                                                <Checkbox
                                                    color="primary"
                                                    checked={isItemSelected}
                                                    onChange={(event) => {
                                                        event.stopPropagation(); // 이벤트 버블링 방지
                                                        handleCheckboxClickProfile(event, row); // 아이템 선택 처리
                                                    }}
                                                    inputProps={{
                                                    'aria-labelledby': labelId,
                                                    }}
                                                    sx={{
                                                        '&.Mui-checked': {
                                                            color: '#171C61', // 원하는 색상
                                                        }
                                                    }}
                                                />
                                                </TableCell>
                                                <TableCell
                                                    component="th"
                                                    id={labelId}
                                                    scope="row"
                                                    padding="none"
                                                    sx={{
                                                        padding:'0px 10px',
                                                        fontSize: '13px', whiteSpace:'nowrap'
                                                    }}
                                                >
                                                    {row.name}
                                                </TableCell>
                                                <TableCell padding="none" sx={{padding:'0px 10px', fontSize: '13px', whiteSpace:'nowrap'}} align="left">{row.encrypt_str}</TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <>
                        {
                            visibleRowsProfile.length > 0 && (
                                <>
                                    <Divider />
                                    <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                                        <EnhancedTableToolbar numSelected={selectedProfile.length} />
                                        <TablePagination
                                            sx={{
                                                width: 'auto',
                                                '.MuiToolbar-root': {
                                                    minHeight: '30px !important',
                                                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                        lineHeight: '1.4375em',
                                                        margin: '0',
                                                        fontSize: '13px',
                                                    },
                                                    '.MuiTablePagination-input': {
                                                        height: '30px',
                                                        fontSize: '13px',
                                                        paddingLeft: '0px',
                                                        marginRight: '8px',
                                                    },
                                                    '.MuiSelect-select': {
                                                        paddingLeft: '0px',
                                                        fontSize: '13px',
                                                    },
                                                    '.MuiIconButton-root': {
                                                        padding: '5px',
                                                    }
                                                },                    
                                            }}
                                            rowsPerPageOptions={[20, 50, 100, { label: 'All', value: -1 }]}
                                            component="div"
                                            count={visibleRowsProfile.length}
                                            rowsPerPage={rowsPerPageProfile}
                                            page={pageProfile}
                                            onPageChange={handleChangePageProfile}
                                            onRowsPerPageChange={handleChangeRowsPerPageProfile}
                                        />
                                    </div>
                                </>
                            )
                        }
                    </>
                    <Divider />
                    <div style={{padding:'10px 0px', display:'flex', justifyContent:'left', alignItems:'center', marginTop: 'auto', flexShrink: 0}}>
                        <Button
                            variant="contained"
                            sx={{
                                margin:'0px 5px',
                                padding:'4px 8px',
                                fontSize:'13px',
                                minWidth:'40px',
                                height:'28px',
                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                            }}
                            onClick={newProfile} // 버튼 클릭 시 getEnableSGWID 함수 호출}
                        >
                            NEW
                        </Button>
                        <Button
                            variant="contained"
                            sx={{
                                margin:'0px 5px', 
                                padding:'4px 8px', 
                                fontSize:'13px',
                                minWidth:'40px',
                                height:'28px',
                                background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                            }}
                            disabled={selectedProfile.length === 0}
                            onClick={delProfiles}
                        >
                            DELETE
                        </Button>
                    </div>
                </Box>
                <Divider orientation="vertical" flexItem sx={{ mx: 2 }} />
                <Box sx={{width:'50%', display: 'flex', flexDirection: 'column', minHeight: 0}}>
                    <div style={{padding:'6px 16px', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink: 0}}>
                        <div style={{
                            fontWeight: 700,
                            color: '#41A5F5',
                            fontSize: '1.5rem'
                        }}>
                            Profile 소속 가상네트워크(VN) 목록
                        </div>
                        <div>
                            <FormControl variant="standard" size="small" sx={{ width: '250px', mt: 0 }}>
                                <InputLabel
                                    htmlFor="searchValueProVR"
                                    shrink={searchValueProVR !== ''}
                                    sx={{
                                        fontSize: '14px',
                                        transform: searchValueProVR !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                        '&.Mui-focused': {
                                            transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                        },
                                    }}
                                >
                                    쉼표로 조건 구분, #:와일드카드
                                </InputLabel>
                                <Input
                                    autoComplete='off'
                                    id="searchValueProVR"
                                    value={searchValueProVR || ''}
                                    onChange={handleSearchChangeProVR}
                                    endAdornment={
                                        <InputAdornment position="end">
                                            <IconButton>
                                                <SearchIcon sx={{padding:'0px', color:'#000000'}}/>
                                            </IconButton>
                                        </InputAdornment>
                                    }
                                    sx={{
                                        height: '29px',
                                        fontSize: '14px',
                                        '&.MuiInput-root': {
                                            marginTop: '0px',
                                        },
                                        '&.MuiInputBase-root': {
                                            marginTop: '0px',
                                        }
                                    }}
                                />
                            </FormControl>
                        </div>
                    </div>
                    <TableContainer 
                        sx={{
                            flex: 1, minHeight: 0, // 남은 공간 채움
                            overflowY: 'auto', // 세로 스크롤 활성화
                            overflowX: 'auto', // 가로 스크롤도 필요할 때 활성화
                        }}
                    >
                        <Table
                            stickyHeader aria-label="sticky table"
                            size={'small'}
                        >
                            <TableHead>
                                <TableRow>
                                    {vrColumns
                                        .filter(headCell => headCell.id !== 'id') // id 컬럼 제외
                                        .map((headCell) => (
                                            <TableCell
                                                key={headCell.id}
                                                align={headCell.numeric ? 'right' : 'left'}
                                                padding={headCell.disablePadding ? 'none' : 'normal'}
                                                sx={{
                                                    padding:'0px 10px',
                                                    paddingLeft:'15px',
                                                    fontSize: '13px', 
                                                    fontWeight: 'bold', 
                                                    whiteSpace:'nowrap',
                                                    height:'25.57px',
                                                }}
                                            >
                                                {headCell.label}
                                            </TableCell>
                                        ))
                                    }
                                </TableRow>
                            </TableHead>
                            <TableBody>
                            {visibleRowsProVRList?.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} style={{ textAlign: 'left' }}>
                                            <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                <WarningIcon /> &nbsp;&nbsp;No data available
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    visibleRowsProVRList?.map((row, index) => {
                                        const labelId = `enhanced-table-checkbox-${index}`;

                                        return (
                                            <TableRow
                                                hover
                                                tabIndex={-1}
                                                key={row.id}
                                                sx={{
                                                    cursor: 'pointer',
                                                    height:'25.57px',
                                                }}
                                            >
                                                <TableCell
                                                    component="th"
                                                    id={labelId}
                                                    scope="row"
                                                    padding="none"
                                                    sx={{
                                                        padding:'0px 10px',
                                                        paddingLeft:'15px',
                                                        fontSize: '13px', whiteSpace:'nowrap'
                                                    }}
                                                >
                                                    {row.name}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    {
                        visibleRowsProVRList?.length !== 0 ? (
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                                <div></div>
                                <TablePagination
                                    sx={{
                                        width: 'auto',
                                        '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                            minHeight: '30px !important', // 툴바의 높이를 30px로 설정
                                            '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                lineHeight: '1.4375em', // 기본 lineHeight 조정
                                                margin: '0', // 필요에 따라 margin 조정
                                                fontSize: '13px', // 폰트 크기 조정
                                            },
                                            '.MuiTablePagination-input': {
                                                height: '30px', // input 필드 높이 조정
                                                fontSize: '13px', // 폰트 크기 조정
                                                paddingLeft: '0px', // 왼쪽 padding 조정
                                                marginRight: '8px', // margin-right 설정
                                            },
                                            '.MuiSelect-select': {
                                                paddingLeft: '0px', // padding-left 설정,
                                                fontSize: '13px', // 폰트 크기 조정
                                            },
                                            '.MuiIconButton-root': {
                                                padding: '5px', // 아이콘 버튼의 padding 조정
                                            }
                                        },                    
                                    }}
                                    rowsPerPageOptions={[20, 50, 100, {label: 'All', value: -1}]}
                                    component="div"
                                    count={visibleRowsProVRList.length} // 전체 필터링된 로우의 개수를 사용해야 합니다.
                                    rowsPerPage={rowsPerPageProVRList}
                                    page={pageProVRList}
                                    onPageChange={handleChangePageProVRList}
                                    onRowsPerPageChange={handleChangeRowsPerPageProVRList}
                                    slotProps={{
                                        select: {
                                            MenuProps: {
                                                sx: {
                                                    '& .MuiMenuItem-root': {
                                                        fontSize: '13px',
                                                    }
                                                }
                                            }
                                        }
                                    }}
                                />
                            </div> ) 
                        : (null)
                    }
                </Box>
            </div>

            <Dialog 
                open={modalProfileOpen} 
                onClose={handleClose}
                disableRestoreFocus={true}
                PaperProps={{
                    sx: {
                        minWidth: '550px',  // 여기서 minWidth를 설정
                    },
                }}
            >
                <DialogTitle sx={{ backgroundColor: '#171C61', color: 'white', fontSize:'20px', padding:'16px'}}>
                    {
                        newFlag ? 'Profile 생성' : 'Profile 수정'
                    }
                </DialogTitle>
                <DialogContent sx={{ paddingTop:'10px !important', padding:'10px 16px'}}>
                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                            padding:'5px 0px',
                        }}
                    >
                        <div style={{width:'120px', padding:'5px 0px', fontSize:'14px'}}>이름</div>
                        <TextField
                            autoComplete='off'
                            id='profile_name'
                            variant="standard"
                            style={{flex:1}}
                            value={profileName || ''}
                            onChange={(e) => handleChange(e, 'profile_name')}
                            helperText={'이름 입력'}
                            sx={{
                                '& .MuiInputBase-root': {
                                    fontSize:'13px', // 글씨 크기
                                    color: '#000', // 텍스트 색상 유지
                                },
                                '& .MuiInput-root': {
                                    fontSize:'13px', // 글씨 크기
                                    color: '#000', // 텍스트 색상 유지
                                    '&:after': {
                                        borderBottomColor: '#171C61', // 포커스 시 밑줄 색상
                                    },
                                },
                            }}
                        />
                    </Typography>
                    <Typography component='div' style={{display:'flex', justifyContent:'left', alignItems:'flex-start', // center에서 flex-start로 변경
                        padding:'5px 0px'}}
                    >
                        <div style={{width:'120px', padding:'5px 0px', fontSize:'14px'}}>암호화</div>
                        <FormControl variant="standard" sx={{ flex: 1}}>
                            <Select
                                labelId="encryption-scope-label"
                                value={encryptStr}
                                onChange={(e) => setEncryptStr(e.target.value)}
                                sx={{ fontSize: '14px' }}
                            >
                                <MenuItem value={2} sx={{fontSize:'14px'}}>사용안함</MenuItem>
                                <MenuItem value={1} sx={{fontSize:'14px'}}>사용</MenuItem>
                            </Select>
                        </FormControl>
                    </Typography>
                    <Typography component='div' style={{padding:'5px 0px'}}
                    >
                        <div style={{padding:'5px 0px', fontSize:'14px'}}>가상 네트워크(VN) 목록</div>
                        <TableContainer component={Paper} sx={{
                            background: '#F5F5F5',
                        }}>
                            
                            <div style={{padding:'10px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                <div style={{display:'flex', justifyContent:'left', alignItems:'center'}}>
                                    <CustomTooltip title="목록에 가상 네트워크(VN)를 추가합니다."
                                        disableInteractive
                                    >
                                        <span>
                                            <Button
                                                variant="contained"
                                                sx={{
                                                    margin:'0px 5px', 
                                                    padding:'4px 8px', 
                                                    fontSize:'13px',
                                                    minWidth:'40px',
                                                    height:'28px',
                                                    background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                                }}
                                                onClick={handleButtonAddVR} // 클릭 이벤트에 핸들러 연결
                                            >
                                                ADD
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                    <CustomTooltip title="목록에서 선택한 가상 네트워크(VN)를 제거합니다." disableInteractive>
                                        <span>
                                            <Button
                                                variant="contained"
                                                sx={{
                                                        margin:'0px 5px', 
                                                        padding:'4px 8px', 
                                                        fontSize:'13px',
                                                        minWidth:'40px',
                                                        height:'28px',
                                                        background:'#3F51B5', '&:hover': { backgroundColor: '#5A6ABE'}
                                                    }}
                                                disabled={selectedVRList.length === 0}
                                                onClick={handleButtonDelVR}
                                            >
                                                REMOVE
                                            </Button>
                                        </span>
                                    </CustomTooltip>
                                </div>
                                <div>
                                    <FormControl variant="standard" size="small" sx={{ width: '200px', mt: 0 }}>
                                        <InputLabel
                                            htmlFor="searchValueVR"
                                            shrink={searchValueVR !== ''}
                                            sx={{
                                                fontSize: '14px',
                                                transform: searchValueVR !== '' ? 'translate(0, -10px) scale(0.75)' : 'translate(0, 4px) scale(1)',
                                                '&.Mui-focused': {
                                                    transform: 'translate(0, -10px) scale(0.75)', // 포커스 시 라벨을 위로 이동
                                                },
                                            }}
                                        >
                                            Search
                                        </InputLabel>
                                        <Input
                                            autoComplete='off'
                                            id="searchValueVR"
                                            value={searchValueVR || ''}
                                            onChange={handleSearchChangeVR}
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <IconButton>
                                                        <SearchIcon sx={{padding:'0px', color:'#000000'}}/>
                                                    </IconButton>
                                                </InputAdornment>
                                            }
                                            sx={{
                                                height: '29px',
                                                fontSize: '14px',
                                                '&.MuiInput-root': {
                                                    marginTop: '0px',
                                                },
                                                '&.MuiInputBase-root': {
                                                    marginTop: '0px',
                                                }
                                            }}
                                        />
                                    </FormControl>
                                </div>
                            </div>
                            <TableContainer 
                                sx={{
                                    maxHeight: 'calc(10*25.57px + 25.48px)', // 최대 높이 설정
                                    overflowY: 'auto', // 세로 스크롤 활성화,
                                }}
                            >
                                <Table
                                    stickyHeader 
                                    aria-label="sticky table"
                                    size={'small'}
                                >
                                    <EnhancedTableHeadVRList 
                                        numSelected={selectedVRList.length}
                                        order={orderVRList}
                                        orderBy={orderByVRList}
                                        onSelectAllClick={handleSelectAllClickVRList}
                                        onRequestSort={handleRequestSortVRList}
                                        rowCount={visibleRowsVRList.length}
                                    />
                                    <TableBody>
                                        {visibleRowsVRList?.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={7} style={{ textAlign: 'left' }}>
                                                    <div style={{display:'flex', justifyContent:'left', alignContent:'center'}}>
                                                        <WarningIcon /> &nbsp;&nbsp;No data available
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            visibleRowsVRList?.map((row, index) => {
                                                const isItemSelected = isSelectedVRList(row);
                                                const labelId = `enhanced-table-checkbox-${index}`;

                                                return (
                                                    <TableRow
                                                        hover
                                                        //onClick={(event) => handleClick(event, row.id)}
                                                        role="checkbox"
                                                        aria-checked={isItemSelected}
                                                        tabIndex={-1}
                                                        key={row.id}
                                                        selected={isItemSelected}
                                                        sx={{
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        <TableCell padding="checkbox"
                                                            sx={{
                                                                height:'25px',
                                                                padding:'0px 8px !important',
                                                            }}
                                                        >
                                                            <Checkbox
                                                                color="primary"
                                                                checked={isItemSelected}
                                                                onChange={(event) => {
                                                                    event.stopPropagation();
                                                                    handleCheckboxClickVRList(event, row); // 아이템 선택 처리
                                                                }}
                                                                inputProps={{
                                                                'aria-labelledby': labelId,
                                                                }}
                                                                sx={{
                                                                    '&.Mui-checked': {
                                                                        color: '#171C61', // 원하는 색상
                                                                    }
                                                                }}
                                                            />
                                                        </TableCell>
                                                        <TableCell
                                                            component="th"
                                                            id={labelId}
                                                            scope="row"
                                                            padding="none"
                                                            sx={{
                                                                padding:'0px 5px',
                                                                fontSize: '13px', whiteSpace:'nowrap'
                                                            }}
                                                        >
                                                            {row.name}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            <Divider />
                            <div style={{height:'30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap'}}>
                                <EnhancedTableToolbarVRList numSelected={selectedVRList.length} />
                                <TablePagination
                                    sx={{
                                        paddingRight:'16px !important',
                                        width: 'auto',
                                        '.MuiToolbar-root': { // MUI v5 스타일링 문법을 사용
                                            minHeight: '30px !important', // 툴바의 높이를 30px로 설정
                                            '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                                                lineHeight: '1.4375em', // 기본 lineHeight 조정
                                                margin: '0', // 필요에 따라 margin 조정
                                                fontSize: '13px', // 폰트 크기 조정
                                            },
                                            '.MuiTablePagination-input': {
                                                height: '30px', // input 필드 높이 조정
                                                fontSize: '13px', // 폰트 크기 조정
                                                paddingLeft: '0px', // 왼쪽 padding 조정
                                                marginRight: '8px', // margin-right 설정
                                            },
                                            '.MuiSelect-select': {
                                                paddingLeft: '0px', // padding-left 설정,
                                                fontSize: '13px', // 폰트 크기 조정
                                            },
                                            '.MuiIconButton-root': {
                                                padding: '5px', // 아이콘 버튼의 padding 조정
                                            }
                                        },
                                    }}
                                    rowsPerPageOptions={[]} // 행 개수 선택 숨김
                                    component="div"
                                    count={filteredVRList.length}
                                    rowsPerPage={rowsPerPageVRList}
                                    page={pageVRList}
                                    onPageChange={() => {}} // 페이지 이동 기능 제거
                                    onRowsPerPageChange={() => {}} // 행 개수 변경 기능 제거
                                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
                                    showFirstButton={false}
                                    showLastButton={false}
                                    // ActionsComponent를 빈 컴포넌트로 전달하여 페이지 이동 버튼 숨김
                                    ActionsComponent={() => null}
                                />
                            </div>
                        </TableContainer>
                    </Typography>
                </DialogContent>
                <Divider sx={{marginBottom:'10px'}}/>
                <DialogActions sx={{
                    display: 'flex',            // Flexbox 사용
                    justifyContent: 'center',   // 가로 가운데 정렬
                    alignItems: 'center',        // 세로 가운데 정렬
                    gap: '20px',
                    padding: '10px !important',
                    paddingTop: '10px !important',
                    '& > :not(:first-of-type)': {
                        marginLeft: 0,
                }}}>
                    <Button 
                        onClick={handleAddProfileList} 
                        color="primary" variant="contained" 
                        sx={{marginLeft:'20px', backgroundColor:'#171C61', '&:hover': { backgroundColor: '#383C77'}}}
                        disabled={
                            profileName.trim() === '' // 이름이 비어있으면 비활성화
                        }
                    >
                        확인
                    </Button>
                    <Button
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                        sx={{color:'inherit', backgroundColor:'#FFFFFF', '&:hover': { backgroundColor: '#E8E8E8'}}}
                    >
                        취소
                    </Button>
                    
                </DialogActions>
            </Dialog>
            
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
            <BulkCmdList show={modalBulkCmd} onHide={cmdListClose} data={cmdData} />

            <EditAesProfile show={modalVRListOpen} onHide={handleCloseVRList} currentVr={visibleRowsVRList} onConfirm={handleConfirmVRList}/>
        </div>
    );
};

export default AesMode;