import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { expenseService } from '../services/expenses'
import { useAuth } from './AuthContext'

// Initial State
const initialState = {
  expenses: [],
  categories: [],
  filters: {
    category: '',
    dateRange: null,
    search: '',
    sortBy: 'date',
    sortOrder: 'desc'
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  },
  loading: false,
  error: null,
  selectedExpense: null
}

// Action Types
const EXPENSE_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_EXPENSES: 'SET_EXPENSES',
  ADD_EXPENSE: 'ADD_EXPENSE',
  UPDATE_EXPENSE: 'UPDATE_EXPENSE',
  DELETE_EXPENSE: 'DELETE_EXPENSE',
  SET_FILTERS: 'SET_FILTERS',
  SET_PAGINATION: 'SET_PAGINATION',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_SELECTED_EXPENSE: 'SET_SELECTED_EXPENSE',
  SET_CATEGORIES: 'SET_CATEGORIES'
}

// Expense Reducer
const expenseReducer = (state, action) => {
  switch (action.type) {
    case EXPENSE_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload }

    case EXPENSE_ACTIONS.SET_EXPENSES:
      return { 
        ...state, 
        expenses: action.payload,
        loading: false,
        error: null
      }

    case EXPENSE_ACTIONS.ADD_EXPENSE:
      return {
        ...state,
        expenses: [action.payload, ...state.expenses],
        loading: false
      }

    case EXPENSE_ACTIONS.UPDATE_EXPENSE:
      return {
        ...state,
        expenses: state.expenses.map(expense =>
          expense.id === action.payload.id ? action.payload : expense
        ),
        loading: false
      }

    case EXPENSE_ACTIONS.DELETE_EXPENSE:
      return {
        ...state,
        expenses: state.expenses.filter(expense => expense.id !== action.payload),
        loading: false
      }

    case EXPENSE_ACTIONS.SET_FILTERS:
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
        pagination: { ...state.pagination, page: 1 }
      }

    case EXPENSE_ACTIONS.SET_PAGINATION:
      return {
        ...state,
        pagination: { ...state.pagination, ...action.payload }
      }

    case EXPENSE_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false }

    case EXPENSE_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null }

    case EXPENSE_ACTIONS.SET_SELECTED_EXPENSE:
      return { ...state, selectedExpense: action.payload }

    case EXPENSE_ACTIONS.SET_CATEGORIES:
      return { ...state, categories: action.payload }

    default:
      return state
  }
}

// Create Context
const ExpenseContext = createContext()

// Expense Provider Component
export const ExpenseProvider = ({ children }) => {
  const [state, dispatch] = useReducer(expenseReducer, initialState)
  const { isAuthenticated } = useAuth()

  // Fetch expenses when filters or pagination change
  useEffect(() => {
    if (isAuthenticated) {
      fetchExpenses()
    }
  }, [state.filters, state.pagination.page, isAuthenticated])

  // Fetch Expenses
  const fetchExpenses = async () => {
    try {
      dispatch({ type: EXPENSE_ACTIONS.SET_LOADING, payload: true })
      
      const params = {
        page: state.pagination.page,
        limit: state.pagination.limit,
        ...state.filters
      }
      
      const response = await expenseService.getExpenses(params)
      
      dispatch({ type: EXPENSE_ACTIONS.SET_EXPENSES, payload: response.expenses })
      dispatch({
        type: EXPENSE_ACTIONS.SET_PAGINATION,
        payload: {
          total: response.pagination.totalExpenses,
          totalPages: response.pagination.totalPages,
          hasNext: response.pagination.hasNext,
          hasPrev: response.pagination.hasPrev
        }
      })
    } catch (error) {
      dispatch({
        type: EXPENSE_ACTIONS.SET_ERROR,
        payload: error.response?.data?.error?.message || 'Failed to fetch expenses'
      })
    }
  }

  // Add Expense
  const addExpense = async (expenseData) => {
    try {
      dispatch({ type: EXPENSE_ACTIONS.SET_LOADING, payload: true })
      const newExpense = await expenseService.createExpense(expenseData)
      dispatch({ type: EXPENSE_ACTIONS.ADD_EXPENSE, payload: newExpense })
      return newExpense
    } catch (error) {
      dispatch({
        type: EXPENSE_ACTIONS.SET_ERROR,
        payload: error.response?.data?.error?.message || 'Failed to add expense'
      })
      throw error
    }
  }

  // Update Expense
  const updateExpense = async (id, expenseData) => {
    try {
      dispatch({ type: EXPENSE_ACTIONS.SET_LOADING, payload: true })
      const updatedExpense = await expenseService.updateExpense(id, expenseData)
      dispatch({ type: EXPENSE_ACTIONS.UPDATE_EXPENSE, payload: updatedExpense })
      return updatedExpense
    } catch (error) {
      dispatch({
        type: EXPENSE_ACTIONS.SET_ERROR,
        payload: error.response?.data?.error?.message || 'Failed to update expense'
      })
      throw error
    }
  }

  // Delete Expense
  const deleteExpense = async (id) => {
    try {
      dispatch({ type: EXPENSE_ACTIONS.SET_LOADING, payload: true })
      await expenseService.deleteExpense(id)
      dispatch({ type: EXPENSE_ACTIONS.DELETE_EXPENSE, payload: id })
    } catch (error) {
      dispatch({
        type: EXPENSE_ACTIONS.SET_ERROR,
        payload: error.response?.data?.error?.message || 'Failed to delete expense'
      })
      throw error
    }
  }

  // Update Filters
  const updateFilters = (newFilters) => {
    dispatch({ type: EXPENSE_ACTIONS.SET_FILTERS, payload: newFilters })
  }

  // Update Pagination
  const updatePagination = (newPagination) => {
    dispatch({ type: EXPENSE_ACTIONS.SET_PAGINATION, payload: newPagination })
  }

  // Select Expense
  const selectExpense = (expense) => {
    dispatch({ type: EXPENSE_ACTIONS.SET_SELECTED_EXPENSE, payload: expense })
  }

  // Clear Error
  const clearError = () => {
    dispatch({ type: EXPENSE_ACTIONS.CLEAR_ERROR })
  }

  // Context Value
  const value = {
    ...state,
    fetchExpenses,
    addExpense,
    updateExpense,
    deleteExpense,
    updateFilters,
    updatePagination,
    selectExpense,
    clearError
  }

  return (
    <ExpenseContext.Provider value={value}>
      {children}
    </ExpenseContext.Provider>
  )
}

// Custom Hook
export const useExpense = () => {
  const context = useContext(ExpenseContext)
  if (!context) {
    throw new Error('useExpense must be used within an ExpenseProvider')
  }
  return context
}
