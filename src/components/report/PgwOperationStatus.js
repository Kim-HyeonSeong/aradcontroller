import { Box, Button, Card, CardContent, Divider, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { PickersDay } from '@mui/x-date-pickers/PickersDay/PickersDay';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { resetSearchInfo } from '../log/admin/HisAdminCommon';
import { SnackbarAlertContext } from '../../actions/SnackbarAlert';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import EditNoteIcon from '@mui/icons-material/EditNote';
import dayjs from 'dayjs';
import ApexCharts from 'apexcharts';
import * as CstDef from '../../commons/CstDef';
import * as CvtReportDvcStsCmd from '../bulk_cmd/convert/report/ConvertReportDeviceStatusCmd';
import SesstionError from '../cards/SesstionError';

const defaultChartOptions = {
    chart: {
        toolbar: { show: false },
        height: 220,
        type: 'line',
        background: '#eeeeee',
    },
    stroke: {
        width: 2,
        curve: 'smooth',
    },
    dataLabels: { enabled: false },
    series: [],
    colors: [
        '#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe',
        '#008080', '#e6beff', '#9a6324', '#fffac8', '#800000', '#aaffc3', '#808000', '#ffd8b1', '#000075', '#808080',
        '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#800080', '#ff1493', '#00ced1', '#ff8c00',
        '#8b0000', '#2e8b57', '#4682b4', '#20b2aa', '#daa520', '#7fff00', '#dc143c', '#1e90ff', '#32cd32', '#ff4500'
    ],
    xaxis: {
        categories: [],
    },
    yaxis: {
        show: true,
        labels: {
            formatter: function (val) {
                return Number(val).toFixed(0); // 소수점 제거
            },
        },
    },
    legend: {
        position: 'top',
        floating: true,
        offsetY: 0,
        offsetX: 0,
    },
    markers: { size: 3 },
    grid: {
        padding: {
            left: 30,
            right: 30,
        },
    },
    tooltip: {
        y: {
            formatter: function (val) {
                return Number(val).toFixed(0); // 소수점 제거
            },
        },
    },
};

const PgwOperationStatus = ({printRef, chartInstRef}) => {
    const { dateFrom, dateTo } = resetSearchInfo();
    const chartRef = useRef(null);
    const [chartOptions, setChartOptions] = useState(defaultChartOptions);
    const [dvcgData, setDvcgData] = useState([]);
    const [dvcData, setDvcData] = useState([]);
    const [tnlData, setTnlData] = useState([]);
    const [startDay, setStartDay] = useState(dateFrom ? dayjs(dateFrom) : null);
    const [endDay, setEndDay] = useState(dateTo ? dayjs(dateTo) : null);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [chartRendered, setChartRendered] = useState(false);

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const setDefaultChart = () => {
        setChartOptions(defaultChartOptions);
    };

    const handleDateChange = (newValue, id) => {
        if (id === 'start') {
            setStartDay(newValue);
        } else if (id === 'end') {
            setEndDay(newValue);
        }
    };

    const handleClear = (id, onClear) => {
        onClear();
        if (id === 'start') {
            setStartDay(null);
        } else if (id === 'end') {
            setEndDay(null);
        }

    };

    const handleToday = (id) => {
        const today = dayjs();
        if (id === 'start') {
            setStartDay(today);
        } else if (id === 'end') {
            setEndDay(today);
        }
    };

    const makeReportData = async () => {
        let searchInfo = {
            dateFrom: startDay ? startDay.format('YYYY-MM-DD') : '',
            dateTo: endDay ? endDay.format('YYYY-MM-DD') : ''
        };

        unsetChart();
        //getPgwgData();
        await getDvcgData();
        await onLogChart(searchInfo);
    }

    const getDvcgData = async () => {
        let cmd = CvtReportDvcStsCmd.getReportDvcStatusToBulkCmd('TOTAL', null);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        console.log('ret.data', ret.data);
        updateDvcgShowData(ret.data);
    }

    // const getPgwgData = () => {
    //     let ret = { data:null}

    //     ret.data = getReportData().DummyData_page5_1_1.message;
    //     updatePgwgShowData(ret.data);
    // }

    const updateDvcgShowData = (data) => {
        let dummyDvcgData = [];
        let dummyDvcData = [];
        let dummyTnlData = [];
        
        if (data == null) {
            setDvcgData(dummyDvcgData);
            setDvcData(dummyDvcData);
            setTnlData(dummyTnlData);
            return;
        }

        dummyDvcgData.push(
            buildShowDvcg('Total', data.total)
        )

        if (data.device_group_list != null && data.device_group_list.length > 0) {
            for (let dvcg of data.device_group_list) {
                let temp = buildShowDvcg(dvcg.name, dvcg);
                dummyDvcgData.push(temp);
            }
        }

        //pgw
        if (data.device_off_list.length > 0) {
            for (let dvc of data.device_off_list) {
                let temp = buildShowDvcOff(dvc);
                dummyDvcData.push(temp);
            }
        }

        //tnl
        if (data.tunnel_down_list.length > 0) {
            for (let tnl of data.tunnel_down_list) {
                let temp = buildShowTnlDown(tnl);
                dummyTnlData.push(temp);
            }
        }

        setDvcgData(dummyDvcgData);
        console.log('dummyDvcgData', dummyDvcgData);
        setDvcData(dummyDvcData);
        console.log('dummyDvcData', dummyDvcData);
        setTnlData(dummyTnlData);
        console.log('dummyTnlData', dummyTnlData);
    }

    const onLogChart = async (searchInfo) => {
        console.log(searchInfo);
        // dummy for TEST
        let cmd = CvtReportDvcStsCmd.getReportDvcStatusToBulkCmd('CHART', searchInfo);
        let ret = await applyCmd(cmd);
        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }
        updateChartShowData(ret.data);
        renderChart();
    }

    const renderChart = () => {
        // chartOptions를 완전히 복사
        setChartRendered(true);
        const options = { ...chartOptions };

        // series와 xaxis.categories가 항상 배열인지 확인
        if (!Array.isArray(options.series)) options.series = [];
        if (!options.xaxis) options.xaxis = {};
        if (!Array.isArray(options.xaxis.categories)) options.xaxis.categories = [];

        if (chartInstRef.current) {
            chartInstRef.current.destroy();
        }
        chartInstRef.current = new ApexCharts(chartRef.current, options);
        chartInstRef.current.render();
    };

    const updateChartShowData = (data) => {
        let yshow = false;
        let data_list = [];

        if (data != null) {
            yshow = true;
            data_list = data;
        }

        setChartXnY(yshow, data_list);
    }

    const setChartXnY = (yshow, data_list) => {
        let options = { ...chartOptions };

        let date = buildShowChartDate(data_list);
        options.xaxis = options.xaxis || {};
        options.xaxis.categories = Array.isArray(date) ? date : [];

        let series = buildShowChartSeries(data_list);
        options.series = Array.isArray(series) ? series : [];

        // 동적 높이 계산: series 개수에 따라 차트 높이 조정
        const minHeight = 220; // 최소 높이
        const heightPerSeries = 20; // 각 시리즈당 추가 높이
        const calculatedHeight = Math.max(minHeight, minHeight + (series.length * heightPerSeries));
        
        options.chart = options.chart || {};
        options.chart.height = calculatedHeight;

        setChartOptions(options);
    };

    const unsetChart = () => {
        if (chartInstRef.current) {
            chartInstRef.current.destroy();
            chartInstRef.current = null;
        }
        setChartRendered(false);
    };

    const buildShowDvcg = (name, info) => {
        let temp = {};
        temp.name = name;
        temp.dvc_total = Number(info.enable_count) + Number(info.disable_count);
        temp.dvc_on_cnt = info.alive_count;
        temp.dvc_off_cnt = info.dead_count;
        temp.dvc_disable_cnt = info.disable_count;
        temp.tnl_up_cnt = info.up_count;
        temp.tnl_down_cnt = info.down_count;
        return temp;
    }

    const buildShowDvcOff = (dvc) => {
        let stsStr = '';
        if (dvc.enable !== CstDef.MODE_ENABLE) {
            stsStr = '비활성';
        } else if (dvc.status !== CstDef.STS_SYS_ON) {
            stsStr = 'OFF';
        } else if (dvc.updown !== 1) {
            stsStr = '터널 DOWN';
        }

        let temp = {};
        temp.name = dvc.name;
        temp.ip = dvc.ip;
        temp.status = stsStr;
        temp.last_ka_time = dvc.last_ka_time;
        return temp;
    }

    const buildShowTnlDown = (tnl) => {
        let stsStr = '';
        if (tnl.status !== 1) {
            stsStr = 'DOWN';
        }
        let temp = {};
        temp.dvc_name = tnl.device_name;
        temp.name = tnl.vn_name;
        temp.status = stsStr;
        // temp.down_time = tnl.down_time
        return temp;
    }

    const buildShowChartDate = (data_list) => {
        let date = [];
        if (data_list.length > 0) {
            for (let data of data_list) {
            date.push(data.date);
            }
        }
       
        return date;
    }

    const buildShowChartSeries = (data_list) => {
        let series = [];
        if (data_list.length === 0) {
            return series;
        }
        // pgwg
        for (let data of data_list) {
            if (data.device_count.length === 0) {
                continue;
            }
            for (let dvcg of data.device_count) {
                let exist = false;
                for (let item of series) {
                    if (dvcg.name === item.name) {
                        exist = true;
                    }
                }
                if (exist === false) {
                    series.push({
                        name: dvcg.name,
                        data: Array.from({ length: data_list.length }, () => 0),
                    });
                }
            }
        }
        // data
        for (let idx = 0; idx < data_list.length; idx++) {
            // series index is idx
            for (let dvcg of data_list[idx].device_count) {
                for (let item of series) {
                    if (dvcg.name === item.name) {
                        item.data[idx] = dvcg.cnt;
                    }
                }
            }
        }
        console.log(series);
        return series;
    }

    useEffect(() => {
        // series에 데이터가 있을 때만 차트 생성
        if (chartRendered === true && chartOptions) {
            renderChart();
        } else {
            unsetChart();
        }
    }, [chartOptions, chartRendered]);

    useEffect(() => {
        setDefaultChart();
    }, []);

    useEffect(() => {
        if (startDay && endDay && endDay.isBefore(startDay, 'day')) {
            showSnackbar('시작일이 종료일보다 늦습니다.', 'warning');
            setEndDay(null);
        }
    }, [startDay, endDay, showSnackbar]);

    return (
        <div style={{ padding:'16px' }}>
            <div style={{ width: "1000px", whiteSpace: 'nowrap', height:'auto' }}>
                <Card>
                    <div style={{ display: 'flex', alignItems: 'center', padding: '15px' }}>
                        <div>
                            기간 : &nbsp;&nbsp;
                        </div>
                        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
                            <Box sx={{ position: 'relative' }}>
                                <DatePicker
                                    value={startDay}
                                    onChange={(newValue) => handleDateChange(newValue, 'start')}
                                    format="YYYY-MM-DD"
                                    placeholder="연도-월-일"
                                    slots={{
                                        actionBar: ({ onClear }) => (
                                            <>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                    <Button onClick={() => handleClear('start', onClear)}>삭제</Button>
                                                    <Button onClick={() => handleToday('start')}>오늘</Button>
                                                </div>
                                            </>
                                        ),
                                        day: (props) => (
                                        <PickersDay {...props} />
                                        )
                                    }}
                                    slotProps={{
                                        textField: {
                                            variant: "standard", // 아래쪽만 테두리
                                            placeholder:"연도-월-일",
                                        },
                                        actionBar: {
                                            actions: ['clear']
                                        }
                                    }}
                                    sx={{
                                        width: "120px",
                                        '& .MuiOutlinedInput-input': {
                                            height: '23px',
                                            padding: '8px 14px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            top: '-5px',
                                            '&.Mui-focused': {
                                                top: '0px',
                                            },
                                            '&.MuiInputLabel-shrink': {
                                                top: '0px',
                                            },
                                        },
                                    }}
                                />
                            </Box>
                            &nbsp;&nbsp;~&nbsp;&nbsp;
                            <Box sx={{ position: 'relative' }}>
                                <DatePicker
                                    value={endDay}
                                    onChange={(newValue) => handleDateChange(newValue, 'end')}
                                    format="YYYY-MM-DD"
                                    slots={{
                                        actionBar: ({ onClear }) => (
                                            <>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                    <Button onClick={() => handleClear('end', onClear)}>삭제</Button>
                                                    <Button onClick={() => handleToday('end')}>오늘</Button>
                                                </div>
                                            </>
                                        ),
                                        day: (props) => (
                                        <PickersDay {...props} />
                                        )
                                    }}
                                    slotProps={{
                                        textField: {
                                            variant: "standard", // 아래쪽만 테두리
                                            placeholder:"연도-월-일",
                                        },
                                        actionBar: {
                                            actions: ['clear']
                                        }
                                    }}
                                    sx={{
                                        width: "120px",
                                        '& .MuiOutlinedInput-input': {
                                            height: '23px',
                                            padding: '8px 14px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            top: '-5px',
                                            '&.Mui-focused': {
                                                top: '0px',
                                            },
                                            '&.MuiInputLabel-shrink': {
                                                top: '0px',
                                            },
                                        },
                                    }}
                                />
                            </Box>
                        </LocalizationProvider>
                        &nbsp;&nbsp;
                        <Button 
                            variant="contained"
                            onClick={makeReportData}
                            sx={{ ml: 1, minWidth: '56px', padding: '4px 6px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                        >
                            <EditNoteIcon /> 작성
                        </Button>
                    </div>
                    <Divider />
                    <div style={{ padding: '16px', minHeight: 'calc(100vh - 120px)', height:'auto' }}>
                        <div style={{ padding: '24px' }}>
                            <Card sx={{ border: '1px solid #E0E0E0', borderRadius: '8px', boxShadow: 'none' }}>
                                <CardContent ref={printRef}>
                                    <Typography id="reportHeader" sx={{ fontSize: 14, fontWeight: 'bold', backgroundColor:'#171C61', color:'#FFFFFF', padding:'8px 12px' }}>
                                        <div>
                                            작성 대상 : 단말장치(P-GW) 운영 현황
                                        </div>
                                        <div>
                                            대상 기간 : {startDay ? startDay.format('YYYY-MM-DD') : ''} ~ {endDay ? endDay.format('YYYY-MM-DD') : ''}
                                        </div>
                                        <div>
                                            작성 일자 : {dayjs().format('YYYY-MM-DD HH:mm:ss')}
                                        </div>
                                    </Typography>
                                    <Box id="dvcLineChart" sx={{marginTop: 2, padding: '0px 12px', height:'auto'}} ref={chartRef}  />
                                    <Divider sx={{ margin: '12px 0' }} />
                                    <Typography variant="body2" component="div" sx={{ whiteSpace: 'pre-line', minHeight: '200px', padding: '8px 12px' }}>
                                        <div style={{ marginBottom: 24 }}>
                                            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>P-GW Group 현황</div>
                                            <Table size="small" sx={{ border: '1px solid #ccc', '& .MuiTableCell-root': {
                                                fontSize: '12px',
                                                fontWeight: 550,
                                            }, }}>
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell rowSpan={2} align="left">P-GW Group Name</TableCell>
                                                        <TableCell rowSpan={2} align="left" sx={{ border: '1px solid #ccc' }}>총 수량</TableCell>
                                                        <TableCell colSpan={3} align="center" sx={{ border: '1px solid #ccc' }}>통신현황</TableCell>
                                                        <TableCell colSpan={2} align="center" sx={{ border: '1px solid #ccc' }}>터널 현황</TableCell>
                                                    </TableRow>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>ON</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>OFF</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>비활성</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>UP</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>DOWN</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {dvcgData.map((item, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.name}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dvc_total}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dvc_on_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dvc_off_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dvc_disable_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.tnl_up_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.tnl_down_cnt}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        {/* PGW OFF Status Lists */}
                                        <div style={{ marginBottom: 24 }}>
                                            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>PGW OFF Status Lists</div>
                                            <Table size="small" sx={{ border: '1px solid #ccc', '& .MuiTableCell-root': {
                                                fontSize: '12px',
                                                fontWeight: 550,
                                            }, }}>
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Name</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>IP</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Status</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Last K/A time</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {dvcData.map((item, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.name}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.ip}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.status}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.last_ka_time}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        {/* 터널 DOWN Lists */}
                                        <div>
                                            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>터널 DOWN Lists</div>
                                            <Table size="small" sx={{ border: '1px solid #ccc', '& .MuiTableCell-root': {
                                                fontSize: '12px',
                                                fontWeight: 550,
                                            }, }}>
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>PGW Name</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>VN Name</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Status</TableCell>
                                                        {/* <TableCell align="left">Down time</TableCell> */}
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {tnlData.map((item, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dvc_name}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.name}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.status}</TableCell>
                                                            {/* <TableCell align="left">{item.down_time}</TableCell> */}
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </Typography>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </Card>
            </div>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default PgwOperationStatus;
