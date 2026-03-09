import { setup, assign, fromPromise } from 'xstate';
import { SignUpWithEmailAndPassword } from '../../services/auth.service';
import { 
  type AuthResponse as RegisterUserResponseType,
  type RegisterUserRequest as RegisterUserRequestType,
} from '../../services/auth.service';

interface SignupContext {
  name: string;
  email: string;
  password: string;
  error: string | null;
}

type SignupEvent = {
  type: 'CHANGE';
  field: 'name' | 'email' | 'password';
  value: string;
} | { type: 'SUBMIT' } | { type: 'RETRY' };

const initialContext: SignupContext = {
  name: '',
  email: '',
  password: '',
  error: null,
};

export const signupMachine = setup({
  types: {
    context: {} as SignupContext,
    events: {} as SignupEvent,
  },
  guards: {
    isValid: ({ context }: { context: SignupContext }) => {
      const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(context.email);
      return (
        context.name.trim().length > 0 &&
        isEmailValid &&
        context.password.length >= 6
      );
    },
  },
  actions: {
    updateField: assign({
      name: ({ context, event }) => event.type === 'CHANGE' && event.field === 'name' ? event.value : context.name,
      email: ({ context, event }) => event.type === 'CHANGE' && event.field === 'email' ? event.value : context.email,
      password: ({ context, event }) => event.type === 'CHANGE' && event.field === 'password' ? event.value : context.password,
    }),
    setError: assign({
      error: ({ event }: any) => {
        // Handle error strings or objects from the promise rejection
        if (event.error instanceof Error) return event.error.message;
        if (typeof event.error === 'string') return event.error;
        return 'Registration failed due to a server error';
      }
    }),
    setValidationError: assign({
      error: () => 'Please ensure all fields are formatted correctly. Password must be at least 6 characters.'
    }),
    clearError: assign({
      error: () => null
    }),
    onSuccess: () => { }, // To be provided via useMachine
  },
  actors: {
    registerUser: fromPromise(async ({ input }: { input: RegisterUserRequestType }): Promise<RegisterUserResponseType> => {
      const response = await SignUpWithEmailAndPassword({
        name: input.name,
        email: input.email,
        password: input.password
      });
      return response;
    })
  }
}).createMachine({
  id: 'signup',
  initial: 'idle',
  context: initialContext,
  states: {
    idle: {
      on: {
        CHANGE: {
          actions: ['updateField', 'clearError']
        },
        SUBMIT: {
          target: 'validating'
        }
      }
    },
    validating: {
      always: [
        { guard: { type: 'isValid' }, target: 'submitting' },
        { target: 'invalid' }
      ]
    },
    invalid: {
      entry: ['setValidationError'],
      on: {
        CHANGE: {
          target: 'idle',
          actions: ['updateField', 'clearError']
        }
      }
    },
    submitting: {
      invoke: {
        src: 'registerUser',
        input: ({ context }: { context: SignupContext }): RegisterUserRequestType => ({
          name: context.name,
          email: context.email,
          password: context.password
        }),
        onDone: {
          target: 'success',
          actions: 'onSuccess'
        },
        onError: {
          target: 'failure',
          actions: 'setError'
        }
      }
    },
    failure: {
      on: {
        CHANGE: {
          target: 'idle',
          actions: ['updateField', 'clearError']
        },
        RETRY: {
          target: 'submitting',
          actions: 'clearError'
        }
      }
    },
    success: {
      type: 'final'
    }
  }
});
