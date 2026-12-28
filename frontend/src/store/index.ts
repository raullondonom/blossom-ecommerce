import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import { connectSession } from '../api/client'
import auth, { sessionExpired } from './authSlice'
import cart from './cartSlice'
import orders from './ordersSlice'
import products from './productsSlice'

const rootReducer = combineReducers({ auth, cart, orders, products })

export type RootState = ReturnType<typeof rootReducer>

/** Creates the store and gives the HTTP client access to the session. */
export function makeStore(preloadedState?: Partial<RootState>) {
  const store = configureStore({ reducer: rootReducer, preloadedState })
  connectSession({
    getToken: () => store.getState().auth.session?.token,
    onRejected: () => store.dispatch(sessionExpired()),
  })
  return store
}

export type AppStore = ReturnType<typeof makeStore>
export type AppDispatch = AppStore['dispatch']

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
