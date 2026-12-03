import React, { useEffect, useState } from 'react';
import { Button, Col, Form, FormControl, InputGroup, Row, Table } from 'react-bootstrap';
import { TextFormat, Translate, getPaginationState, translate } from 'react-jhipster';
import { Link, useLocation } from 'react-router';

import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import InfiniteScroll from 'react-infinite-scroll-component';

import { APP_DATE_FORMAT } from 'app/config/constants';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { overridePaginationStateWithQueryParams } from 'app/shared/util/entity-utils';
import { ASC, DESC, ITEMS_PER_PAGE } from 'app/shared/util/pagination.constants';

import { getEntities, reset, searchEntities } from './notification.reducer';

export const Notification = () => {
  const dispatch = useAppDispatch();

  const pageLocation = useLocation();

  const [search, setSearch] = useState('');
  const [paginationState, setPaginationState] = useState(
    overridePaginationStateWithQueryParams(getPaginationState(pageLocation, ITEMS_PER_PAGE, 'id'), pageLocation.search),
  );
  const [sorting, setSorting] = useState(false);

  const notificationList = useAppSelector(state => state.microservicedemo2.notification.entities);
  const loading = useAppSelector(state => state.microservicedemo2.notification.loading);
  const links = useAppSelector(state => state.microservicedemo2.notification.links);
  const updateSuccess = useAppSelector(state => state.microservicedemo2.notification.updateSuccess);

  const getAllEntities = () => {
    if (search) {
      dispatch(
        searchEntities({
          query: search,
          page: paginationState.activePage - 1,
          size: paginationState.itemsPerPage,
          sort: `${paginationState.sort},${paginationState.order}`,
        }),
      );
    } else {
      dispatch(
        getEntities({
          page: paginationState.activePage - 1,
          size: paginationState.itemsPerPage,
          sort: `${paginationState.sort},${paginationState.order}`,
        }),
      );
    }
  };

  const resetAll = () => {
    dispatch(reset());
    setPaginationState({
      ...paginationState,
      activePage: 1,
    });
    dispatch(getEntities({}));
  };

  useEffect(() => {
    resetAll();
  }, []);

  const startSearching = e => {
    if (search) {
      dispatch(reset());
      setPaginationState({
        ...paginationState,
        activePage: 1,
      });
      dispatch(
        searchEntities({
          query: search,
          page: paginationState.activePage - 1,
          size: paginationState.itemsPerPage,
          sort: `${paginationState.sort},${paginationState.order}`,
        }),
      );
    }
    e.preventDefault();
  };

  const clear = () => {
    dispatch(reset());
    setSearch('');
    setPaginationState({
      ...paginationState,
      activePage: 1,
    });
    dispatch(getEntities({}));
  };

  const handleSearch = event => setSearch(event.target.value);

  useEffect(() => {
    if (updateSuccess) {
      resetAll();
    }
  }, [updateSuccess]);

  useEffect(() => {
    getAllEntities();
  }, [paginationState.activePage]);

  const handleLoadMore = () => {
    if (globalThis.scrollY > 0) {
      setPaginationState({
        ...paginationState,
        activePage: paginationState.activePage + 1,
      });
    }
  };

  useEffect(() => {
    if (sorting) {
      getAllEntities();
      setSorting(false);
    }
  }, [sorting, search]);

  const sort = p => () => {
    dispatch(reset());
    setPaginationState({
      ...paginationState,
      activePage: 1,
      order: paginationState.order === ASC ? DESC : ASC,
      sort: p,
    });
    setSorting(true);
  };

  const handleSyncList = () => {
    resetAll();
  };

  const getSortIconByFieldName = (fieldName: string) => {
    const sortFieldName = paginationState.sort;
    const { order } = paginationState;
    if (sortFieldName !== fieldName) {
      return faSort;
    }
    return order === ASC ? faSortUp : faSortDown;
  };

  return (
    <div>
      <h2 id="notification-heading" data-cy="NotificationHeading">
        <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.home.title">Notifications</Translate>
        <div className="d-flex justify-content-end">
          <Button className="me-2" variant="info" onClick={handleSyncList} disabled={loading}>
            <FontAwesomeIcon icon="sync" spin={loading} />{' '}
            <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.home.refreshListLabel">Refresh List</Translate>
          </Button>
          <Link
            to="/microservicedemo2/notification/new"
            className="btn btn-primary jh-create-entity"
            id="jh-create-entity"
            data-cy="entityCreateButton"
          >
            <FontAwesomeIcon icon="plus" />
            &nbsp;
            <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.home.createLabel">Create new Notification</Translate>
          </Link>
        </div>
      </h2>
      <Row>
        <Col sm="12">
          <Form onSubmit={startSearching}>
            <InputGroup>
              <FormControl
                type="text"
                name="search"
                defaultValue={search}
                onChange={handleSearch}
                placeholder={translate('microserviceDemo2App.microserviceDemo2Notification.home.search')}
              />
              <Button className="input-group-addon">
                <FontAwesomeIcon icon="search" />
              </Button>
              <Button type="reset" className="input-group-addon" onClick={clear}>
                <FontAwesomeIcon icon="trash" />
              </Button>
            </InputGroup>
          </Form>
        </Col>
      </Row>
      <div className="table-responsive">
        <InfiniteScroll
          dataLength={notificationList ? notificationList.length : 0}
          next={handleLoadMore}
          hasMore={paginationState.activePage - 1 < links.next}
          loader={<div className="loader">Loading ...</div>}
        >
          {notificationList?.length > 0 ? (
            <Table responsive>
              <thead>
                <tr>
                  <th className="hand" onClick={sort('id')}>
                    <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.id">ID</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('id')} />
                  </th>
                  <th className="hand" onClick={sort('date')}>
                    <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.date">Date</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('date')} />
                  </th>
                  <th className="hand" onClick={sort('details')}>
                    <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.details">Details</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('details')} />
                  </th>
                  <th className="hand" onClick={sort('sentDate')}>
                    <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.sentDate">Sent Date</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('sentDate')} />
                  </th>
                  <th className="hand" onClick={sort('format')}>
                    <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.format">Format</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('format')} />
                  </th>
                  <th className="hand" onClick={sort('userId')}>
                    <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.userId">User Id</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('userId')} />
                  </th>
                  <th className="hand" onClick={sort('productId')}>
                    <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.productId">Product Id</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('productId')} />
                  </th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {notificationList.map(notification => (
                  <tr key={`entity-${notification.id}`} data-cy="entityTable">
                    <td>
                      <Button as={Link as any} to={`/microservicedemo2/notification/${notification.id}`} variant="link" size="sm">
                        {notification.id}
                      </Button>
                    </td>
                    <td>{notification.date ? <TextFormat type="date" value={notification.date} format={APP_DATE_FORMAT} /> : null}</td>
                    <td>{notification.details}</td>
                    <td>
                      {notification.sentDate ? <TextFormat type="date" value={notification.sentDate} format={APP_DATE_FORMAT} /> : null}
                    </td>
                    <td>
                      <Translate contentKey={`microserviceDemo2App.NotificationType.${notification.format}`} />
                    </td>
                    <td>{notification.userId}</td>
                    <td>{notification.productId}</td>
                    <td className="text-end">
                      <div className="btn-group flex-btn-group-container">
                        <Button
                          as={Link as any}
                          to={`/microservicedemo2/notification/${notification.id}`}
                          variant="info"
                          size="sm"
                          data-cy="entityDetailsButton"
                        >
                          <FontAwesomeIcon icon="eye" />{' '}
                          <span className="d-none d-md-inline">
                            <Translate contentKey="entity.action.view">View</Translate>
                          </span>
                        </Button>
                        <Button
                          as={Link as any}
                          to={`/microservicedemo2/notification/${notification.id}/edit`}
                          variant="primary"
                          size="sm"
                          data-cy="entityEditButton"
                        >
                          <FontAwesomeIcon icon="pencil-alt" />{' '}
                          <span className="d-none d-md-inline">
                            <Translate contentKey="entity.action.edit">Edit</Translate>
                          </span>
                        </Button>
                        <Button
                          onClick={() => (globalThis.location.href = `/microservicedemo2/notification/${notification.id}/delete`)}
                          variant="danger"
                          size="sm"
                          data-cy="entityDeleteButton"
                        >
                          <FontAwesomeIcon icon="trash" />{' '}
                          <span className="d-none d-md-inline">
                            <Translate contentKey="entity.action.delete">Delete</Translate>
                          </span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            !loading && (
              <div className="alert alert-warning">
                <Translate contentKey="microserviceDemo2App.microserviceDemo2Notification.home.notFound">No Notifications found</Translate>
              </div>
            )
          )}
        </InfiniteScroll>
      </div>
    </div>
  );
};

export default Notification;
